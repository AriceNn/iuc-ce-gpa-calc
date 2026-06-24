import os
import re
import json

MD_DIR = os.path.join(os.path.dirname(__file__), 'mdFiles')
OUTPUT_DIR = os.path.join(os.path.dirname(__file__), 'curriculums')

if not os.path.exists(OUTPUT_DIR):
    os.makedirs(OUTPUT_DIR)

def turkish_title(text):
    if not text:
        return text
    words = text.split()
    title_words = []
    for word in words:
        if not word: continue
        first = word[0]
        rest = word[1:]
        
        if first == 'i': first = 'İ'
        elif first == 'ı': first = 'I'
        else: first = first.upper()
        
        rest = rest.replace('I', 'ı').replace('İ', 'i').lower()
        title_words.append(first + rest)
        
    return ' '.join(title_words)

def slugify(text):
    text = text.replace(' ', '_').replace('-', '_').replace('I', 'i').replace('İ', 'i').lower()
    replacements = {'ç':'c', 'ğ':'g', 'ı':'i', 'ö':'o', 'ş':'s', 'ü':'u', '(':'', ')':''}
    for k, v in replacements.items():
        text = text.replace(k, v)
    return re.sub(r'[^a-z0-9_]', '', text)

def parse_credits(num_str):
    if not num_str or not num_str.isdigit() or len(num_str) < 5: 
        return 0, 0, 0, 0, 0, 0
    t = int(num_str[0])
    u = int(num_str[1])
    l = int(num_str[2])
    grup = int(num_str[-1])
    rem = num_str[3:-1]
    
    if len(rem) == 2:
        tk, akts = int(rem[0]), int(rem[1])
    elif len(rem) == 4:
        tk, akts = int(rem[0:2]), int(rem[2:4])
    elif len(rem) == 3:
        tk1, akts1 = int(rem[0]), int(rem[1:3])
        tk2, akts2 = int(rem[0:2]), int(rem[2])
        if tk1 <= akts1:
            tk, akts = tk1, akts1
        else:
            tk, akts = tk2, akts2
    else:
        tk, akts = 0, 0
    return t, u, l, tk, akts, grup

def parse_markdown(file_path):
    with open(file_path, 'r', encoding='utf-8') as file:
        content = file.read()

    lines = []
    for line in content.split('\n'):
        line = line.strip()
        if not line: continue
        if line.startswith('## '):
            inner = line[3:].strip()
            if inner.endswith('YARIYIL DERSLERİ'):
                lines.append(f"HEADER: {inner}")
            else:
                lines.append(inner)
        else:
            lines.append(line)

    curriculum = {}
    current_text = ""
    current_semester = None

    for line in lines:
        if line.startswith("HEADER: "):
            current_semester = line.replace("HEADER: ", "").split('.')[0].strip()
            if current_semester not in curriculum:
                curriculum[current_semester] = []
            current_text = ""
            continue
        
        if current_semester is None:
            continue
            
        if "DERS ADIDERS KODUDERS TÜRÜ" in line:
            continue
        if "TOPLAM" in line and len(line) < 15:
            continue
            
        current_text += " " + line if current_text else line
        current_text = current_text.strip()
        current_text = re.sub(r'\s+', ' ', current_text)
        
        KNOWN_PREFIXES = [
            "PFOD", "VTIN", "VTRN", "ORMU", "CEMI", "INMU", "DUIM", "MKMU", "PHRM", "MEMM", "CTFT", "CTFI", 
            "EBEK", "KIMY", "BIMU", "HMSR", "ELMU", "YUAI", "DNT", "ENMU", "ODAI", "MAMU", "JEMU", "IHMS", 
            "ODTD", "ODGS", "MUHG", "PREP", "ODKP", "JFMU", "ODBSK", "MUHORT", "KAMP", "AİYÖ", "ITDYÖ", 
            "TDYÖ", "İODBİB", "STAJI", "DIMU", "ODYD", "ORFA", "CEMU", "DTDI", "ODBE", "TING", "TDII", "RYII", 
            "DCOS", "SING", "FITR", "ODSK", "AING", "YAII", "ODAK", "IENM", "ODCP", "DFAI", "SHII", "DBYZ", 
            "IDOA", "MYAI", "ODID", "CSII", "ISHI", "ODYO"
        ]
        
        match = re.search(r'^(.*?)(\d{2,4})\s*(Ders|Ortak\s*Ders|Uygulamalı\s*Ders|Staj|Hazirlik\s*Dersi|Formasyon\s*Dersi|İşletmede\s*Mesleki\s*Eğitim|Mesleki\s*Eğitim)\s*(Zorunlu|Seçmeli)\s*(\d{5,8})$', current_text)
        
        if match:
            group1 = match.group(1).strip()
            group2 = match.group(2)
            type_loose = match.group(3).replace(' ', '')
            req = match.group(4)
            nums = match.group(5)
            
            # Extract name and code_letters from group1
            words = group1.split()
            if words:
                last_word = words[-1]
                code_letters = ""
                name_suffix = last_word
                
                for pref in KNOWN_PREFIXES:
                    if last_word.endswith(pref):
                        name_suffix = last_word[:-len(pref)]
                        code_letters = pref
                        break
                
                if not code_letters:
                    # Fallback if no known prefix
                    if len(last_word) >= 4 and last_word[-4:].isupper() and last_word[-4:].isalpha():
                        name_suffix = last_word[:-4]
                        code_letters = last_word[-4:]
                    else:
                        name_suffix = last_word
                        code_letters = ""
                        
                if name_suffix:
                    words[-1] = name_suffix
                    name = " ".join(words)
                else:
                    name = " ".join(words[:-1])
            else:
                name = ""
                code_letters = ""
                
            code = code_letters + group2
            
            # Map type to string with spaces
            type_map = {
                'Ders': 'Ders', 'OrtakDers': 'Ortak Ders', 'UygulamalıDers': 'Uygulamalı Ders',
                'Staj': 'Staj', 'HazirlikDersi': 'Hazırlık Dersi', 'FormasyonDersi': 'Formasyon Dersi',
                'İşletmedeMeslekiEğitim': 'Mesleki Eğitim', 'MeslekiEğitim': 'Mesleki Eğitim'
            }
            type_ = type_map.get(type_loose, type_loose)
            
            t, u, l, tk, akts, grup = parse_credits(nums)
            
            curriculum[current_semester].append({
                "code": code,
                "name": name,
                "type": type_,
                "required": req == "Zorunlu",
                "T": t,
                "U": u,
                "L": l,
                "TK": tk,
                "AKTS": akts
            })
            current_text = ""
            
    return curriculum

def main():
    if not os.path.exists(MD_DIR):
        print(f"Error: {MD_DIR} does not exist.")
        return

    faculties = []
    
    for filename in os.listdir(MD_DIR):
        if not filename.endswith('.md'): continue
        
        path = os.path.join(MD_DIR, filename)
        with open(path, 'r', encoding='utf-8') as file:
            content = file.read()
            
        # Extract Faculty and Department
        lines = content.split('\n')
        faculty_name = "Diğer"
        dept_name = "Bilinmeyen Bölüm"
        
        for i, line in enumerate(lines):
            line = line.replace('##', '').strip()
            if 'FAKÜLTESİ' in line or 'MYO' in line or 'YÜKSEKOKULU' in line:
                faculty_name = line
            if line == 'Diploma Program Adı' and i + 1 < len(lines):
                dept_line = lines[i+1].replace('##', '').replace(':', '').strip()
                dept_name = dept_line.split(',')[0].strip()
                break
                
        # Handle parsed data
        curriculum_data = parse_markdown(path)
        if not curriculum_data:
            print(f"Warning: No curriculum parsed for {filename}")
            continue
            
        fac_id = slugify(faculty_name[:15] if len(faculty_name) > 15 else faculty_name)
        dept_id = slugify(dept_name)
        unique_dept_id = f"{fac_id}_{dept_id}"
        
        # Check if faculty exists in our list
        fac_obj = next((f for f in faculties if f["name"].lower() == turkish_title(faculty_name).lower()), None)
        if not fac_obj:
            fac_obj = {
                "id": fac_id,
                "name": turkish_title(faculty_name),
                "departments": []
            }
            faculties.append(fac_obj)
            
        fac_obj["departments"].append({
            "id": unique_dept_id,
            "name": turkish_title(dept_name)
        })
        
        # Write JS module
        js_content = f"export const CURRICULUM = {json.dumps(curriculum_data, indent=2, ensure_ascii=False)};\n"
        with open(os.path.join(OUTPUT_DIR, f"{unique_dept_id}.js"), 'w', encoding='utf-8') as f:
            f.write(js_content)

    # Clean faculties array and write faculties.js
    for fac in faculties:
        fac["departments"] = sorted(fac["departments"], key=lambda x: x["name"])
    faculties = sorted(faculties, key=lambda x: x["name"])
    
    faculties_js = f"export const FACULTIES = {json.dumps(faculties, indent=2, ensure_ascii=False)};\n\n"
    faculties_js += "export function getDepartmentName(departmentId) {\n  for (const faculty of FACULTIES) {\n    const dept = faculty.departments.find(d => d.id === departmentId);\n    if (dept) return dept.name;\n  }\n  return 'Bilinmeyen Bölüm';\n}\n\n"
    faculties_js += "export function getFacultyName(facultyId) {\n  const faculty = FACULTIES.find(f => f.id === facultyId);\n  return faculty ? faculty.name : 'Bilinmeyen Fakülte';\n}\n"
    
    with open(os.path.join(os.path.dirname(__file__), "faculties.js"), 'w', encoding='utf-8') as f:
        f.write(faculties_js)
        
    # Write index.js
    index_exports = []
    index_map = []
    
    for fac in faculties:
        for dept in fac["departments"]:
            dept_id = dept["id"]
            index_exports.append(f"import {{ CURRICULUM as {dept_id} }} from './{dept_id}';")
            index_map.append(f"  '{dept_id}': {dept_id},")
            
    index_js = "\n".join(index_exports) + "\n\nexport const CURRICULUMS = {\n" + "\n".join(index_map) + "\n};\n\nexport function getCurriculum(departmentId) {\n  return CURRICULUMS[departmentId] || {};\n}\n"
    
    with open(os.path.join(OUTPUT_DIR, "index.js"), 'w', encoding='utf-8') as f:
        f.write(index_js)

    print("Successfully processed all curriculums!")

if __name__ == "__main__":
    main()
