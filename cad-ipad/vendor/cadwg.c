/* cadwg.c - tulis gambar CAD iPad ke DWG R2000 dengan API LibreDWG.
 * Masukan: teks baris per baris, kolom dipisah TAB (dibuat oleh app.js).
 *   Y  nama warna on lock          layer
 *   CL nama                        layer aktif
 *   H  tinggiTeks skalaDim         header
 *   L  ly co x1 y1 x2 y2           LINE
 *   C  ly co cx cy r               CIRCLE
 *   A  ly co cx cy r a1 a2         ARC (radian)
 *   P  ly co tutup n x y b ...     LWPOLYLINE (bulge)
 *   T  ly co x y h rot ha va teks  TEXT (\n dan \\ di-escape)
 *   S  ly co x1 y1 x2 y2 x3 y3     SOLID
 *   B  nama                        mulai blok anonim dimensi (*D)
 *   E                              akhir blok
 *   D  ly co jenis blok x1 y1 x2 y2 dx dy tx ty rot teks   DIMENSION
 *   Semua entitas sesudah B dan sebelum E masuk ke blok itu.
 *   Awalan "p" pada nama perintah (mis. pL) = paper space.
 * Lisensi: GPL-3.0 (sama dengan LibreDWG).
 */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <dwg.h>
#include <dwg_api.h>

#define MAXF 4096
static Dwg_Data *dwg;
static Dwg_Object_BLOCK_HEADER *ms, *ps, *cur_blk;
static unsigned long long std_style, cont_lt;

typedef struct { char name[256]; unsigned long long h; } lay_t;
static lay_t lays[2048]; static int nlays;

static unsigned long long find_layer (const char *n)
{
  for (int i = 0; i < nlays; i++) if (!strcmp (lays[i].name, n)) return lays[i].h;
  return lays[0].h;
}

static void unesc (char *s)
{
  char *d = s;
  for (; *s; s++)
    {
      if (*s == '\\' && s[1] == 'n') { *d++ = '\n'; s++; }
      else if (*s == '\\' && s[1] == '\\') { *d++ = '\\'; s++; }
      else *d++ = *s;
    }
  *d = 0;
}

static void set_common (Dwg_Object_Entity *ent, const char *ly, int co)
{
  ent->layer = dwg_add_handleref (dwg, 5, find_layer (ly), NULL);
  ent->color.index = (co <= 0 || co > 256) ? (co == 0 ? 0 : 256) : co;
}

static int split (char *line, char **f)
{
  int n = 0; f[n++] = line;
  for (char *p = line; *p; p++)
    if (*p == '\t') { *p = 0; if (n < MAXF) f[n++] = p + 1; }
  return n;
}

#define D(i) atof (f[i])

static Dwg_Object_BLOCK_HEADER *target (int paper)
{
  if (cur_blk) return cur_blk;
  return paper ? ps : ms;
}

static void add_text (Dwg_Object_BLOCK_HEADER *b, const char *ly, int co,
                      double x, double y, double h, double rot, int ha, int va, char *s)
{
  dwg_point_3d p = { x, y, 0 };
  unesc (s);
  Dwg_Entity_TEXT *t = dwg_add_TEXT (b, s[0] ? s : " ", &p, h > 0 ? h : 2.5);
  if (!t) return;
  t->rotation = rot;
  if (ha || va)
    {
      t->horiz_alignment = ha; t->vert_alignment = va;
      t->alignment_pt.x = x; t->alignment_pt.y = y;
      t->dataflags &= ~2;
    }
  if (std_style) t->style = dwg_add_handleref (dwg, 5, std_style, NULL);
  set_common (t->parent, ly, co);
}

static int process (char *buf)
{
  char *save = NULL;
  static char *f[MAXF + 1];
  for (char *line = strtok_r (buf, "\n", &save); line; line = strtok_r (NULL, "\n", &save))
    {
      size_t L = strlen (line);
      if (L && line[L - 1] == '\r') line[L - 1] = 0;
      int n = split (line, f);
      char *c = f[0];
      int paper = 0;
      if (c[0] == 'p' && c[1]) { paper = 1; c++; }
      if (!strcmp (c, "Y") && n >= 5)
        {
          Dwg_Object_LAYER *l;
          int err;
          if (!strcmp (f[1], "0")) l = dwg_get_first_object (dwg, DWG_TYPE_LAYER)->tio.object->tio.LAYER;
          else l = dwg_add_LAYER (dwg, f[1]);
          if (!l) continue;
          int col = atoi (f[2]); if (col < 1 || col > 255) col = 7;
          l->color.index = atoi (f[3]) ? col : -col;
          l->on = atoi (f[3]) ? 1 : 0;
          l->locked = atoi (f[4]) ? 1 : 0;
          /* DWG: bit 2 = off, 8 = lock, 16 = plot, 0x3E0 = lineweight bawaan */
          l->flag0 = 0x3E0 | 16 | (l->on ? 0 : 2) | (l->locked ? 8 : 0);
          l->plotflag = 1;
          if (cont_lt && (!l->ltype || !l->ltype->absolute_ref)) l->ltype = dwg_add_handleref (dwg, 5, cont_lt, NULL);
          Dwg_Object *o = dwg_obj_generic_to_object (l, &err);
          if (o && nlays < 2048)
            { strncpy (lays[nlays].name, f[1], 255); lays[nlays].h = o->handle.value; nlays++; }
        }
      else if (!strcmp (c, "CL") && n >= 2)
        dwg->header_vars.CLAYER = dwg_add_handleref (dwg, 5, find_layer (f[1]), NULL);
      else if (!strcmp (c, "H") && n >= 3)
        {
          dwg->header_vars.TEXTSIZE = D (1);
          dwg->header_vars.DIMSCALE = D (2);
          dwg->header_vars.LTSCALE = D (2);
        }
      else if (!strcmp (c, "B") && n >= 2)
        {
          cur_blk = dwg_add_BLOCK_HEADER (dwg, f[1]);
          if (cur_blk)
            {
              cur_blk->anonymous = 1; cur_blk->flag |= 1;
              dwg_add_BLOCK (cur_blk, f[1]);
            }
        }
      else if (!strcmp (c, "E"))
        {
          if (cur_blk) dwg_add_ENDBLK (cur_blk);
          cur_blk = NULL;
        }
      else if (!strcmp (c, "L") && n >= 7)
        {
          dwg_point_3d a = { D (3), D (4), 0 }, b = { D (5), D (6), 0 };
          Dwg_Entity_LINE *e = dwg_add_LINE (target (paper), &a, &b);
          if (e) set_common (e->parent, f[1], atoi (f[2]));
        }
      else if (!strcmp (c, "C") && n >= 6)
        {
          dwg_point_3d a = { D (3), D (4), 0 };
          Dwg_Entity_CIRCLE *e = dwg_add_CIRCLE (target (paper), &a, D (5));
          if (e) set_common (e->parent, f[1], atoi (f[2]));
        }
      else if (!strcmp (c, "A") && n >= 8)
        {
          dwg_point_3d a = { D (3), D (4), 0 };
          double a1 = fmod (D (6), 2 * M_PI), a2 = fmod (D (7), 2 * M_PI);
          if (a1 < 0) a1 += 2 * M_PI;
          if (a2 < 0) a2 += 2 * M_PI;
          Dwg_Entity_ARC *e = dwg_add_ARC (target (paper), &a, D (5), a1, a2);
          if (e) set_common (e->parent, f[1], atoi (f[2]));
        }
      else if (!strcmp (c, "P") && n >= 5)
        {
          int np = atoi (f[4]);
          if (np < 2 || n < 5 + np * 3) continue;
          dwg_point_2d *pts = calloc (np, sizeof (dwg_point_2d));
          int hasb = 0;
          for (int i = 0; i < np; i++)
            {
              pts[i].x = D (5 + i * 3); pts[i].y = D (6 + i * 3);
              if (fabs (D (7 + i * 3)) > 1e-12) hasb = 1;
            }
          Dwg_Entity_LWPOLYLINE *e = dwg_add_LWPOLYLINE (target (paper), np, pts);
          free (pts);
          if (!e) continue;
          if (atoi (f[3])) e->flag |= 512;
          if (hasb)
            {
              e->num_bulges = np;
              e->bulges = calloc (np, sizeof (BITCODE_BD));
              for (int i = 0; i < np; i++) e->bulges[i] = D (7 + i * 3);
              e->flag |= 16;
            }
          set_common (e->parent, f[1], atoi (f[2]));
        }
      else if (!strcmp (c, "T") && n >= 10)
        add_text (target (paper), f[1], atoi (f[2]), D (3), D (4), D (5), D (6),
                  atoi (f[7]), atoi (f[8]), f[9]);
      else if (!strcmp (c, "S") && n >= 9)
        {
          dwg_point_3d a = { D (3), D (4), 0 };
          dwg_point_2d b = { D (5), D (6) }, d = { D (7), D (8) };
          Dwg_Entity_SOLID *e = dwg_add_SOLID (target (paper), &a, &b, &d, &d);
          if (e) set_common (e->parent, f[1], atoi (f[2]));
        }
      else if (!strcmp (c, "D") && n >= 15)
        {
          /* D ly co jenis blok x1 y1 x2 y2 dx dy tx ty rot teks */
          dwg_point_3d p1 = { D (5), D (6), 0 }, p2 = { D (7), D (8), 0 },
                       dp = { D (9), D (10), 0 }, tp = { D (11), D (12), 0 };
          Dwg_Object_BLOCK_HEADER *b = target (paper);
          Dwg_DIMENSION_common *dc = NULL;
          if (f[3][0] == 'A')
            {
              Dwg_Entity_DIMENSION_ALIGNED *e = dwg_add_DIMENSION_ALIGNED (b, &p1, &p2, &tp);
              if (e) { e->def_pt.x = dp.x; e->def_pt.y = dp.y; e->def_pt.z = 0; dc = (Dwg_DIMENSION_common *)e; }
            }
          else
            {
              Dwg_Entity_DIMENSION_LINEAR *e = dwg_add_DIMENSION_LINEAR (b, &p1, &p2, &dp, D (13));
              if (e) dc = (Dwg_DIMENSION_common *)e;
            }
          if (!dc) continue;
          dc->text_midpt.x = tp.x; dc->text_midpt.y = tp.y;
          dc->flag1 = 11; /* seperti AutoCAD: teks di posisi bawaan, pakai blok */
          dc->flag = 32 | (f[3][0] == 'A' ? 1 : 0);
          dc->ins_scale.x = dc->ins_scale.y = dc->ins_scale.z = 1.0;
          dc->attachment = 5; dc->lspace_style = 1; dc->lspace_factor = 1.0;
          dc->act_measurement = n >= 16 ? D (15) : 0;
          unesc (f[14]);
          if (f[14][0]) dc->user_text = dwg_add_u8_input (dwg, f[14]);
          BITCODE_H bh = dwg_find_tablehandle (dwg, f[4], "BLOCK");
          if (bh) dc->block = dwg_add_handleref (dwg, 5, bh->absolute_ref, NULL);
          set_common (dc->parent, f[1], atoi (f[2]));
        }
    }
  return 0;
}

/* Buat dokumen dari teks masukan (buf diubah di tempat). */
static Dwg_Data *build (char *buf)
{
  dwg = dwg_new_Document (R_2000, 0, getenv ("CADWG_LOG") ? atoi (getenv ("CADWG_LOG")) : 0);
  if (!dwg) return NULL;
  ms = dwg_model_space_object (dwg)->tio.object->tio.BLOCK_HEADER;
  ps = dwg_paper_space_object (dwg)->tio.object->tio.BLOCK_HEADER;
  nlays = 0; cur_blk = NULL;
  {
    Dwg_Object *l0 = dwg_get_first_object (dwg, DWG_TYPE_LAYER);
    if (l0) { strcpy (lays[0].name, "0"); lays[0].h = l0->handle.value; nlays = 1; }
    Dwg_Object *so = dwg_get_first_object (dwg, DWG_TYPE_STYLE);
    std_style = so ? so->handle.value : 0;
    BITCODE_H lt = dwg_find_tablehandle (dwg, "CONTINUOUS", "LTYPE");
    cont_lt = lt ? lt->absolute_ref : 0;
  }
  dwg->header_vars.INSUNITS = 4; /* mm */
  dwg->header_vars.MEASUREMENT = 1;
  process (buf);
  for (unsigned i = 0; i < dwg->num_objects; i++)
    {
      Dwg_Object *o = &dwg->object[i];
      if (o->fixedtype != DWG_TYPE_LAYER) continue;
      Dwg_Object_LAYER *l = o->tio.object->tio.LAYER;
      int known = 0;
      for (int k = 0; k < nlays; k++) if (lays[k].h == o->handle.value) known = 1;
      if (!known)
        { l->on = 1; l->flag0 = 0x3E0 | (l->flag0 & 16); if (l->color.index < 0) l->color.index = -l->color.index; }
      if (cont_lt && (!l->ltype || !l->ltype->absolute_ref)) l->ltype = dwg_add_handleref (dwg, 5, cont_lt, NULL);
    }
  dwg->header.version = R_2000;
  dwg->header.from_version = R_2000;
  return dwg;
}

static void done (void)
{
  if (dwg) { dwg_free (dwg); free (dwg); dwg = NULL; }
}

#ifdef CADWG_WASM
/* Antarmuka WebAssembly: JS menulis teks ke cadwg_alloc(n), memanggil cadwg_run(ptr, n),
   lalu membaca hasil di cadwg_out() sepanjang cadwg_out_len(). */
#include "bits.h"
#include "encode.h"
static unsigned char *out_buf; static size_t out_len;
__attribute__ ((export_name ("cadwg_alloc"))) void *cadwg_alloc (int n) { return malloc (n + 1); }
__attribute__ ((export_name ("cadwg_free"))) void cadwg_free (void *p) { free (p); }
__attribute__ ((export_name ("cadwg_out"))) unsigned char *cadwg_out (void) { return out_buf; }
__attribute__ ((export_name ("cadwg_out_len"))) int cadwg_out_len (void) { return (int)out_len; }
__attribute__ ((export_name ("cadwg_run"))) int cadwg_run (char *buf, int n)
{
  if (out_buf) { free (out_buf); out_buf = NULL; out_len = 0; }
  buf[n] = 0;
  if (!build (buf)) return 4;
  Bit_Chain dat = { 0 };
  dat.opts = dwg->opts; dat.version = R_2000; dat.from_version = R_2000;
  dat.codepage = dwg->header.codepage;
  int err = dwg_encode (dwg, &dat);
  if (err >= DWG_ERR_CRITICAL || !dat.chain) { done (); return 10; }
  out_buf = dat.chain; out_len = dat.size;
  done ();
  return 0;
}

#else
int cadwg_convert (const char *in_path, const char *out_path)
{
  FILE *fp = fopen (in_path, "rb");
  if (!fp) return 2;
  fseek (fp, 0, SEEK_END); long sz = ftell (fp); fseek (fp, 0, SEEK_SET);
  char *buf = malloc (sz + 1);
  if (fread (buf, 1, sz, fp) != (size_t)sz) { fclose (fp); free (buf); return 3; }
  buf[sz] = 0; fclose (fp);
  if (!build (buf)) { free (buf); return 4; }
  free (buf);
  remove (out_path);
  int err = dwg_write_file (out_path, dwg);
  done ();
  return err >= DWG_ERR_CRITICAL ? 10 : 0;
}

int main (int argc, char **argv)
{
  if (argc < 3) { fprintf (stderr, "pakai: cadwg masukan.txt keluaran.dwg\n"); return 1; }
  int r = cadwg_convert (argv[1], argv[2]);
  if (r) fprintf (stderr, "gagal %d\n", r);
  return r;
}
#endif
