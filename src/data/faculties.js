export const FACULTIES = [
  {
    "id": "cerrahpasa_tip_",
    "name": "Cerrahpaşa Tıp Fakültesi",
    "departments": [
      {
        "id": "cerrahpasa_tip__tip_ingilizce",
        "name": "Tıp (ingilizce)"
      },
      {
        "id": "cerrahpasa_tip__tip_turkce",
        "name": "Tıp (türkçe)"
      }
    ]
  },
  {
    "id": "dis_hekimligi_f",
    "name": "Diş Hekimliği Fakültesi",
    "departments": [
      {
        "id": "dis_hekimligi_f_dis_hekimligi_ingilizce",
        "name": "Diş Hekimliği (ingilizce)"
      }
    ]
  },
  {
    "id": "eczacilik_fakul",
    "name": "Eczacılık Fakültesi",
    "departments": [
      {
        "id": "eczacilik_fakul_eczacilik_ingilizce",
        "name": "Eczacılık (ingilizce)"
      }
    ]
  },
  {
    "id": "fakultesi",
    "name": "Fakültesi",
    "departments": [
      {
        "id": "fakultesi_hemsirelik",
        "name": "Hemşirelik"
      },
      {
        "id": "fakultesi_hemsirelik_ingilizce",
        "name": "Hemşirelik (ingilizce)"
      }
    ]
  },
  {
    "id": "muhendislik_fak",
    "name": "Mühendislik Fakültesi",
    "departments": [
      {
        "id": "muhendislik_fak_bilgisayar_muhendisligi",
        "name": "Bilgisayar Mühendisliği"
      },
      {
        "id": "muhendislik_fak_deniz_ulastirma_isletme_muhendisligi",
        "name": "Deniz Ulaştırma İşletme Mühendisliği"
      },
      {
        "id": "muhendislik_fak_elektrik_elektronik_muhendisligi",
        "name": "Elektrik-elektronik Mühendisliği"
      },
      {
        "id": "muhendislik_fak_endustri_muhendisligi",
        "name": "Endüstri Mühendisliği"
      },
      {
        "id": "muhendislik_fak_jeofizik_muhendisligi",
        "name": "Jeofizik Mühendisliği"
      },
      {
        "id": "muhendislik_fak_jeoloji_muhendisligi",
        "name": "Jeoloji Mühendisliği"
      },
      {
        "id": "muhendislik_fak_kimya",
        "name": "Kimya"
      },
      {
        "id": "muhendislik_fak_kimya_muhendisligi",
        "name": "Kimya Mühendisliği"
      },
      {
        "id": "muhendislik_fak_maden_muhendisligi",
        "name": "Maden Mühendisliği"
      },
      {
        "id": "muhendislik_fak_makine_muhendisligi",
        "name": "Makine Mühendisliği"
      },
      {
        "id": "muhendislik_fak_metalurji_ve_malzeme_muhendisligi",
        "name": "Metalurji Ve Malzeme Mühendisliği"
      },
      {
        "id": "muhendislik_fak_cevre_muhendisligi_ingilizce",
        "name": "Çevre Mühendisliği (ingilizce)"
      },
      {
        "id": "muhendislik_fak_insaat_muhendisligi",
        "name": "İnşaat Mühendisliği"
      }
    ]
  },
  {
    "id": "orman_fakultesi",
    "name": "Orman Fakültesi",
    "departments": [
      {
        "id": "orman_fakultesi_orman_muhendisligi",
        "name": "Orman Mühendisliği"
      }
    ]
  },
  {
    "id": "saglik_bilimler",
    "name": "Sağlık Bilimleri Fakültesi",
    "departments": [
      {
        "id": "saglik_bilimler_ebelik",
        "name": "Ebelik"
      },
      {
        "id": "saglik_bilimler_fizyoterapi_ve_rehabilitasyon",
        "name": "Fizyoterapi Ve Rehabilitasyon"
      }
    ]
  },
  {
    "id": "veteriner_fakul",
    "name": "Veteriner Fakültesi",
    "departments": [
      {
        "id": "veteriner_fakul_veteriner",
        "name": "Veteriner"
      },
      {
        "id": "veteriner_fakul_veteriner_ingilizce",
        "name": "Veteriner (ingilizce)"
      }
    ]
  }
];

export function getDepartmentName(departmentId) {
  for (const faculty of FACULTIES) {
    const dept = faculty.departments.find(d => d.id === departmentId);
    if (dept) return dept.name;
  }
  return 'Bilinmeyen Bölüm';
}

export function getFacultyName(facultyId) {
  const faculty = FACULTIES.find(f => f.id === facultyId);
  return faculty ? faculty.name : 'Bilinmeyen Fakülte';
}
