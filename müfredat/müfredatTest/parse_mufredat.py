import re, json, sys, io

NUM = r'[\d]+(?:[.,]\d+)?'
CODE = r'[A-ZÇĞİÖŞÜ]{2,10}\d{1,6}'
TURU_VALUES = r'(?:Ortak Ders|Hazirlik Dersi|Uygulamalı Ders|Staj|Ders)'

PAT_A = re.compile(
    rf'^(?P<name>.*?)\s*(?P<kod>{CODE})\s+(?P<turu>{TURU_VALUES})\s+(?P<tip>Zorunlu|Seçmeli)\s+'
    rf'(?P<t>{NUM})\s+(?P<u>{NUM})\s+(?P<l>{NUM})\s+(?P<tk>{NUM})\s+(?P<akts>{NUM})\s+(?P<grup>{NUM})\s*$'
)
PAT_B = re.compile(  # İşletmede Mesleki Eğitim rows: türü column wraps to 2 lines, so absent inline
    rf'^(?P<name>.*?)\s*(?P<kod>{CODE})\s+(?P<tip>Zorunlu|Seçmeli)\s+'
    rf'(?P<t>{NUM})\s+(?P<u>{NUM})\s+(?P<l>{NUM})\s+(?P<tk>{NUM})\s+(?P<akts>{NUM})\s+(?P<grup>{NUM})\s*$'
)
SEMESTER_HDR = re.compile(r'^(\d+)\.\s+YARIYIL\s+DERSLERİ')
TOPLAM_LINE = re.compile(rf'TOPLAM\s+(?P<tk>{NUM})\s+(?P<akts>{NUM})\s*$')
GENEL_TOPLAM_LINE = re.compile(rf'GENEL TOPLAM\s+(?P<tk>{NUM})\s+(?P<akts>{NUM})\s*$')

IGNORE_ALWAYS = ['DERS ADI', 'Sayfa ', 'İMZA']  # repeat on every page; never part of a course name
IGNORE_HEADER_ONLY = [
    'İSTANBUL ÜNİVER', 'CERRAHPAŞA', 'MÜFREDAT DERS LİSTESİ', 'Sayı ', 'Diploma Program',
    'Akademik Yıl', 'T.C.', 'FAKÜLTESİ', 'DİŞ HEKİM', 'CERRAHPAŞA TIP'
]
STRAY_TURU_FRAGMENTS = {'İşletmede', 'Mesleki Eğitim', 'Mesleki', 'Eğitim'}

# --- Otomatik isimlendirme: "diploma_program_adi" -> "Medicine_English_Program" gibi ---

TR_MAP = str.maketrans({
    'ı': 'i', 'İ': 'I', 'ş': 's', 'Ş': 'S', 'ğ': 'g', 'Ğ': 'G',
    'ü': 'u', 'Ü': 'U', 'ö': 'o', 'Ö': 'O', 'ç': 'c', 'Ç': 'C',
})

# Bilinen İÜC-Cerrahpaşa program adları -> İngilizce çeviri.
# Listede olmayan programlar otomatik olarak transliterasyonla (Türkçe karakterler
# ASCII'ye çevrilip Title Case yapılarak) adlandırılır, script asla patlamaz.
PROGRAM_TRANSLATIONS = {
    'TIP': 'Medicine',
    'DIS HEKIMLIGI': 'Dentistry',
    'ECZACILIK': 'Pharmacy',
    'HEMSIRELIK': 'Nursing',
    'EBELIK': 'Midwifery',
    'FIZYOTERAPI VE REHABILITASYON': 'Physiotherapy and Rehabilitation',
    'BESLENME VE DIYETETIK': 'Nutrition and Dietetics',
    'COCUK GELISIMI': 'Child Development',
    'SOSYAL HIZMET': 'Social Work',
    'SAGLIK YONETIMI': 'Health Management',
    'ODYOLOJI': 'Audiology',
    'DIL VE KONUSMA TERAPISI': 'Speech and Language Therapy',
    'PERFUZYON TEKNIKLERI': 'Perfusion Techniques',
    'IS SAGLIGI VE GUVENLIGI': 'Occupational Health and Safety',
    'BILGISAYAR MUHENDISLIGI': 'Computer Engineering',
    'ENDUSTRI MUHENDISLIGI': 'Industrial Engineering',
    'ELEKTRIK-ELEKTRONIK MUHENDISLIGI': 'Electrical-Electronics Engineering',
    'ELEKTRIK ELEKTRONIK MUHENDISLIGI': 'Electrical-Electronics Engineering',
    'INSAAT MUHENDISLIGI': 'Civil Engineering',
    'MAKINE MUHENDISLIGI': 'Mechanical Engineering',
    'CEVRE MUHENDISLIGI': 'Environmental Engineering',
    'GIDA MUHENDISLIGI': 'Food Engineering',
    'TEKSTIL MUHENDISLIGI': 'Textile Engineering',
    'BIYOMEDIKAL MUHENDISLIGI': 'Biomedical Engineering',
    'METALURJI VE MALZEME MUHENDISLIGI': 'Metallurgical and Materials Engineering',
    'KIMYA MUHENDISLIGI': 'Chemical Engineering',
    'HUKUK': 'Law',
    'ISLETME': 'Business Administration',
    'IKTISAT': 'Economics',
    'PSIKOLOJI': 'Psychology',
    'MIMARLIK': 'Architecture',
    'VETERINER HEKIMLIGI': 'Veterinary Medicine',
}

LANGUAGE_TRANSLATIONS = {
    'INGILIZCE': 'English',
    'TURKCE': 'Turkish',
    'FRANSIZCA': 'French',
    'ALMANCA': 'German',
    'ARAPCA': 'Arabic',
    'RUSCA': 'Russian',
    'ISPANYOLCA': 'Spanish',
}

DIPLOMA_ADI_RE = re.compile(
    r'^(?P<name>.*?)\s*(?:\((?P<lang>[^)]+)\))?\s*,\s*'
    r'(?:LİSANS|ÖNLİSANS|YÜKSEK LİSANS|DOKTORA)\s*PROGRAMI', re.IGNORECASE
)


def _translit_upper(s):
    return s.translate(TR_MAP).upper().strip()


def _title_from_ascii(s):
    words = re.sub(r'[^A-Za-z0-9]+', ' ', s.translate(TR_MAP)).split()
    return ' '.join(w.capitalize() for w in words)


def derive_output_name(meta, used_names):
    """diploma_program_adi -> 'Medicine_English_Program' gibi temiz bir dosya adı üretir.
    Bilinmeyen program adlarında bile hiçbir zaman hata vermez, transliterasyona düşer.
    Aynı isim tekrar üretilirse _2, _3 ... eklenir (çakışma önleme)."""
    raw = meta.get('diploma_program_adi') or ''
    m = DIPLOMA_ADI_RE.match(raw)
    name_part = m.group('name') if m else raw
    lang_part = m.group('lang') if m else None

    name_key = _translit_upper(name_part)
    program_en = PROGRAM_TRANSLATIONS.get(name_key) or _title_from_ascii(name_part) or 'Unknown Program'

    lang_en = None
    if lang_part:
        lang_key = _translit_upper(lang_part)
        lang_en = LANGUAGE_TRANSLATIONS.get(lang_key) or _title_from_ascii(lang_part)

    base = f"{program_en}_{lang_en}_Program" if lang_en else f"{program_en}_Program"
    base = re.sub(r'\s+', '_', base.strip())
    base = re.sub(r'[^A-Za-z0-9_-]', '', base)

    final = base
    n = 2
    while final in used_names:
        final = f"{base}_{n}"
        n += 1
    used_names.add(final)
    return final


def to_num(s):
    s = s.replace(',', '.')
    v = float(s)
    return int(v) if v.is_integer() else v


def parse_header(lines):
    meta = {}
    for l in lines[:12]:
        if l.strip().startswith('Sayı'):
            meta['sayi'] = l.split(':', 1)[1].split('Tarih')[0].strip()
        if 'Tarih' in l and ':' in l.split('Tarih')[1]:
            meta['tarih'] = l.split('Tarih')[1].split(':', 1)[1].strip()
        if l.strip().startswith('Diploma Program Adı'):
            meta['diploma_program_adi'] = l.split(':', 1)[1].strip()
        if l.strip().startswith('Akademik Yıl'):
            meta['akademik_yil'] = l.split(':', 1)[1].strip()
    # faculty name = the non-blank line just above "MÜFREDAT DERS LİSTESİ" block, already merged from title
    fac_lines = [l.strip() for l in lines[:8] if l.strip() and 'T.C.' not in l and 'İSTANBUL' not in l and 'MÜFREDAT' not in l]
    fak = next((l for l in fac_lines if 'FAKÜLTESİ' in l), None)
    meta['fakulte'] = fak if fak else (' '.join(fac_lines[:2]) if fac_lines else None)
    return meta


def parse_mufredat(path):
    with open(path, encoding='utf-8') as f:
        raw = f.read()
    lines = [l.replace('\f', '').rstrip('\n') for l in raw.split('\n')]

    meta = parse_header(lines)
    semesters = []
    cur = None
    pending_name_prefix = []
    awaiting_name_suffix = False
    in_kurallar = False
    kurallar_lines = []
    genel_toplam = None
    seen_first_semester = False

    for raw_line in lines:
        line = raw_line.rstrip()
        stripped = line.strip()

        if not stripped:
            continue
        if any(sub in stripped for sub in IGNORE_ALWAYS):
            continue
        if stripped.startswith('MÜFREDAT KURALLARI'):
            in_kurallar = True
            continue
        if in_kurallar:
            if stripped.startswith('SINIF YARIYIL KURAL') or stripped == 'İMZA':
                continue
            kurallar_lines.append(stripped)
            continue
        if not seen_first_semester and any(sub in stripped for sub in IGNORE_HEADER_ONLY):
            continue

        m_sem = SEMESTER_HDR.match(stripped)
        if m_sem:
            seen_first_semester = True
            if cur:
                semesters.append(cur)
            cur = {'yariyil_no': int(m_sem.group(1)), 'dersler': [], 'toplam': None}
            pending_name_prefix = []
            awaiting_name_suffix = False
            continue

        m_gt = GENEL_TOPLAM_LINE.search(stripped)
        if m_gt:
            genel_toplam = {'TK': to_num(m_gt.group('tk')), 'AKTS': to_num(m_gt.group('akts'))}
            continue

        m_top = TOPLAM_LINE.search(stripped)
        if m_top and stripped.startswith('TOPLAM'):
            if cur:
                cur['toplam'] = {'TK': to_num(m_top.group('tk')), 'AKTS': to_num(m_top.group('akts'))}
            pending_name_prefix = []
            awaiting_name_suffix = False
            continue

        m = PAT_A.match(stripped) or None
        turu_inline = True
        if not m:
            m = PAT_B.match(stripped)
            turu_inline = False

        if m:
            name_inline = m.group('name').strip()
            name = (' '.join(pending_name_prefix + ([name_inline] if name_inline else []))).strip()
            pending_name_prefix = []
            row = {
                'ders_adi': name,
                'ders_kodu': m.group('kod'),
                'ders_turu': m.group('turu') if turu_inline else 'İşletmede Mesleki Eğitim',
                'tip': m.group('tip'),
                'T': to_num(m.group('t')),
                'U': to_num(m.group('u')),
                'L': to_num(m.group('l')),
                'TK': to_num(m.group('tk')),
                'AKTS': to_num(m.group('akts')),
                'GRUP': to_num(m.group('grup')),
            }
            if cur is None:
                cur = {'yariyil_no': 0, 'dersler': [], 'toplam': None}
            cur['dersler'].append(row)
            awaiting_name_suffix = (name_inline == '')
            continue

        # non-matching content line -> continuation fragment
        if stripped in STRAY_TURU_FRAGMENTS:
            continue  # already resolved via PAT_B hardcode
        if awaiting_name_suffix and cur and cur['dersler']:
            cur['dersler'][-1]['ders_adi'] = (cur['dersler'][-1]['ders_adi'] + ' ' + stripped).strip()
            awaiting_name_suffix = False
        else:
            pending_name_prefix.append(stripped)

    if cur:
        semesters.append(cur)

    return {
        'meta': meta,
        'yariyillar': semesters,
        'genel_toplam': genel_toplam,
        'mufredat_kurallari': kurallar_lines,
    }


def validate(data, label):
    problems = []
    sum_tk, sum_akts = 0, 0
    for sem in data['yariyillar']:
        calc_tk = sum(d['TK'] for d in sem['dersler'])
        calc_akts = sum(d['AKTS'] for d in sem['dersler'])
        decl = sem['toplam']
        if decl is None:
            problems.append(f"[{label}] Yarıyıl {sem['yariyil_no']}: TOPLAM satırı bulunamadı")
        else:
            if abs(calc_tk - decl['TK']) > 0.01:
                problems.append(f"[{label}] Yarıyıl {sem['yariyil_no']}: TK toplamı uyuşmuyor (hesaplanan {calc_tk} != belge {decl['TK']})")
            if abs(calc_akts - decl['AKTS']) > 0.01:
                problems.append(f"[{label}] Yarıyıl {sem['yariyil_no']}: AKTS toplamı uyuşmuyor (hesaplanan {calc_akts} != belge {decl['AKTS']})")
        sum_tk += calc_tk
        sum_akts += calc_akts
    gt = data['genel_toplam']
    if gt:
        if abs(sum_tk - gt['TK']) > 0.01:
            problems.append(f"[{label}] GENEL TOPLAM TK uyuşmuyor (hesaplanan {sum_tk} != belge {gt['TK']})")
        if abs(sum_akts - gt['AKTS']) > 0.01:
            problems.append(f"[{label}] GENEL TOPLAM AKTS uyuşmuyor (hesaplanan {sum_akts} != belge {gt['AKTS']})")
    return problems


def pdf_to_layout_text(pdf_path, out_dir='.'):
    import subprocess, os
    base = os.path.splitext(os.path.basename(pdf_path))[0]
    txt_path = os.path.join(out_dir, base + '_layout.txt')
    subprocess.run(['pdftotext', '-layout', pdf_path, txt_path], check=True)
    return txt_path


if __name__ == '__main__':
    import os, csv

    if len(sys.argv) < 2:
        print("Kullanım: python parse_mufredat.py dosya1.pdf [dosya2.pdf ...] [--outdir DIZIN]")
        sys.exit(1)

    args = sys.argv[1:]
    outdir = '.'
    if '--outdir' in args:
        i = args.index('--outdir')
        outdir = args[i + 1]
        args = args[:i] + args[i + 2:]
    os.makedirs(outdir, exist_ok=True)

    all_problems = []
    combined_courses = []
    manifest = []
    used_names = set()
    for pdf_path in args:
        src_name = os.path.basename(pdf_path)
        txt_path = pdf_to_layout_text(pdf_path, outdir)
        data = parse_mufredat(txt_path)
        data['meta']['kaynak_dosya'] = src_name

        label = derive_output_name(data['meta'], used_names)

        json_path = os.path.join(outdir, f'{label}.json')
        with open(json_path, 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
        problems = validate(data, label)
        all_problems += problems
        n_courses = sum(len(s['dersler']) for s in data['yariyillar'])
        print(f"{src_name} -> {label}.json  ({len(data['yariyillar'])} yarıyıl, {n_courses} ders)")
        manifest.append({
            'kaynak_dosya': src_name,
            'cikti_adi': f'{label}.json',
            'diploma_program_adi': data['meta'].get('diploma_program_adi'),
            'fakulte': data['meta'].get('fakulte'),
        })
        for sem in data['yariyillar']:
            for d in sem['dersler']:
                row = dict(d)
                row['program'] = label
                row['yariyil_no'] = sem['yariyil_no']
                combined_courses.append(row)

    manifest_path = os.path.join(outdir, 'isim_haritasi.csv')
    with open(manifest_path, 'w', newline='', encoding='utf-8-sig') as f:
        w = csv.DictWriter(f, fieldnames=['kaynak_dosya', 'cikti_adi', 'diploma_program_adi', 'fakulte'])
        w.writeheader()
        w.writerows(manifest)

    combined_json = os.path.join(outdir, 'tum_dersler_combined.json')
    with open(combined_json, 'w', encoding='utf-8') as f:
        json.dump(combined_courses, f, ensure_ascii=False, indent=2)

    combined_csv = os.path.join(outdir, 'tum_dersler_combined.csv')
    fields = ['program', 'yariyil_no', 'ders_kodu', 'ders_adi', 'ders_turu', 'tip', 'T', 'U', 'L', 'TK', 'AKTS', 'GRUP']
    with open(combined_csv, 'w', newline='', encoding='utf-8-sig') as f:
        w = csv.DictWriter(f, fieldnames=fields)
        w.writeheader()
        for r in combined_courses:
            w.writerow({k: r[k] for k in fields})

    print(f"\nToplam birleşik ders satırı: {len(combined_courses)} -> {combined_json}, {combined_csv}")
    print(f"İsim eşleme tablosu -> {manifest_path}")
    if all_problems:
        print("\n--- DOĞRULAMA SORUNLARI (veri kaybı olabilir, kontrol edin) ---")
        for p in all_problems:
            print(p)
    else:
        print("\nTüm yarıyıl ve genel toplamlar (TK/AKTS) belgedeki TOPLAM satırlarıyla birebir eşleşti. Veri kaybı yok.")
