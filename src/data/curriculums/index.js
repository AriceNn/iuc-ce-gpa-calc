import { CURRICULUM as cerrahpasa_tip__tip_ingilizce } from './cerrahpasa_tip__tip_ingilizce';
import { CURRICULUM as cerrahpasa_tip__tip_turkce } from './cerrahpasa_tip__tip_turkce';
import { CURRICULUM as dis_hekimligi_f_dis_hekimligi_ingilizce } from './dis_hekimligi_f_dis_hekimligi_ingilizce';
import { CURRICULUM as eczacilik_fakul_eczacilik_ingilizce } from './eczacilik_fakul_eczacilik_ingilizce';
import { CURRICULUM as fakultesi_hemsirelik } from './fakultesi_hemsirelik';
import { CURRICULUM as fakultesi_hemsirelik_ingilizce } from './fakultesi_hemsirelik_ingilizce';
import { CURRICULUM as muhendislik_fak_bilgisayar_muhendisligi } from './muhendislik_fak_bilgisayar_muhendisligi';
import { CURRICULUM as muhendislik_fak_deniz_ulastirma_isletme_muhendisligi } from './muhendislik_fak_deniz_ulastirma_isletme_muhendisligi';
import { CURRICULUM as muhendislik_fak_elektrik_elektronik_muhendisligi } from './muhendislik_fak_elektrik_elektronik_muhendisligi';
import { CURRICULUM as muhendislik_fak_endustri_muhendisligi } from './muhendislik_fak_endustri_muhendisligi';
import { CURRICULUM as muhendislik_fak_jeofizik_muhendisligi } from './muhendislik_fak_jeofizik_muhendisligi';
import { CURRICULUM as muhendislik_fak_jeoloji_muhendisligi } from './muhendislik_fak_jeoloji_muhendisligi';
import { CURRICULUM as muhendislik_fak_kimya } from './muhendislik_fak_kimya';
import { CURRICULUM as muhendislik_fak_kimya_muhendisligi } from './muhendislik_fak_kimya_muhendisligi';
import { CURRICULUM as muhendislik_fak_maden_muhendisligi } from './muhendislik_fak_maden_muhendisligi';
import { CURRICULUM as muhendislik_fak_makine_muhendisligi } from './muhendislik_fak_makine_muhendisligi';
import { CURRICULUM as muhendislik_fak_metalurji_ve_malzeme_muhendisligi } from './muhendislik_fak_metalurji_ve_malzeme_muhendisligi';
import { CURRICULUM as muhendislik_fak_cevre_muhendisligi_ingilizce } from './muhendislik_fak_cevre_muhendisligi_ingilizce';
import { CURRICULUM as muhendislik_fak_insaat_muhendisligi } from './muhendislik_fak_insaat_muhendisligi';
import { CURRICULUM as orman_fakultesi_orman_muhendisligi } from './orman_fakultesi_orman_muhendisligi';
import { CURRICULUM as saglik_bilimler_ebelik } from './saglik_bilimler_ebelik';
import { CURRICULUM as saglik_bilimler_fizyoterapi_ve_rehabilitasyon } from './saglik_bilimler_fizyoterapi_ve_rehabilitasyon';
import { CURRICULUM as veteriner_fakul_veteriner } from './veteriner_fakul_veteriner';
import { CURRICULUM as veteriner_fakul_veteriner_ingilizce } from './veteriner_fakul_veteriner_ingilizce';

export const CURRICULUMS = {
  'cerrahpasa_tip__tip_ingilizce': cerrahpasa_tip__tip_ingilizce,
  'cerrahpasa_tip__tip_turkce': cerrahpasa_tip__tip_turkce,
  'dis_hekimligi_f_dis_hekimligi_ingilizce': dis_hekimligi_f_dis_hekimligi_ingilizce,
  'eczacilik_fakul_eczacilik_ingilizce': eczacilik_fakul_eczacilik_ingilizce,
  'fakultesi_hemsirelik': fakultesi_hemsirelik,
  'fakultesi_hemsirelik_ingilizce': fakultesi_hemsirelik_ingilizce,
  'muhendislik_fak_bilgisayar_muhendisligi': muhendislik_fak_bilgisayar_muhendisligi,
  'muhendislik_fak_deniz_ulastirma_isletme_muhendisligi': muhendislik_fak_deniz_ulastirma_isletme_muhendisligi,
  'muhendislik_fak_elektrik_elektronik_muhendisligi': muhendislik_fak_elektrik_elektronik_muhendisligi,
  'muhendislik_fak_endustri_muhendisligi': muhendislik_fak_endustri_muhendisligi,
  'muhendislik_fak_jeofizik_muhendisligi': muhendislik_fak_jeofizik_muhendisligi,
  'muhendislik_fak_jeoloji_muhendisligi': muhendislik_fak_jeoloji_muhendisligi,
  'muhendislik_fak_kimya': muhendislik_fak_kimya,
  'muhendislik_fak_kimya_muhendisligi': muhendislik_fak_kimya_muhendisligi,
  'muhendislik_fak_maden_muhendisligi': muhendislik_fak_maden_muhendisligi,
  'muhendislik_fak_makine_muhendisligi': muhendislik_fak_makine_muhendisligi,
  'muhendislik_fak_metalurji_ve_malzeme_muhendisligi': muhendislik_fak_metalurji_ve_malzeme_muhendisligi,
  'muhendislik_fak_cevre_muhendisligi_ingilizce': muhendislik_fak_cevre_muhendisligi_ingilizce,
  'muhendislik_fak_insaat_muhendisligi': muhendislik_fak_insaat_muhendisligi,
  'orman_fakultesi_orman_muhendisligi': orman_fakultesi_orman_muhendisligi,
  'saglik_bilimler_ebelik': saglik_bilimler_ebelik,
  'saglik_bilimler_fizyoterapi_ve_rehabilitasyon': saglik_bilimler_fizyoterapi_ve_rehabilitasyon,
  'veteriner_fakul_veteriner': veteriner_fakul_veteriner,
  'veteriner_fakul_veteriner_ingilizce': veteriner_fakul_veteriner_ingilizce,
};

export function getCurriculum(departmentId) {
  return CURRICULUMS[departmentId] || {};
}
