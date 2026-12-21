import { Belge, ILETISIM } from "../Belge";

export const metadata = { title: "Destek — KMY Arena" };

export default function Destek() {
  return (
    <Belge baslik="Destek" guncelleme="21 Aralık 2026">
      <p>Sorunuz burada yoksa <a href={`mailto:${ILETISIM.eposta}?subject=KMY%20Arena%20destek`}>{ILETISIM.eposta}</a> adresine yazın. Dershanenizin adını ve kullandığınız cihazı eklerseniz daha hızlı yardımcı oluruz. Şifrenizi yazmayın.</p>
      <h2>Davet kodum yok</h2>
      <p>KMY Arena’ya yalnızca dershanenizin verdiği davet koduyla kayıt olunur. Kodu dershanenizin sekreterliğinden isteyin.</p>
      <h2>Şifremi unuttum</h2>
      <p>Dershanenize başvurun; sekreterlik ya da yönetici size yeni bir şifre verir. İlk girişte kendi şifrenizi belirlersiniz.</p>
      <h2>Soruda hata var</h2>
      <p>Soruyu çözdükten sonra <b>Soruda hata var</b> düğmesine dokunun. Öğretmeniniz inceler; hata doğruysa soru kaldırılır.</p>
      <h2>Rahatsız edici bir içerik gördüm</h2>
      <p>İçeriğin yanındaki <b>Şikâyet et</b> düğmesini kullanın. Şikâyet dershanenizin yetkilisine gider. <b>Engelle</b> düğmesiyle o kişinin yazdıklarını kendinize kapatabilirsiniz.</p>
      <h2>Hesabımı silmek istiyorum</h2>
      <p>Uygulamada <b>Profil → Hesabımı sil</b> yolunu izleyin. Ayrıntı: <a href="/hesap-silme">Hesap silme</a>.</p>
      <h2>Dershanemde kullanmak istiyorum</h2>
      <p><a href="/demo">Canlı demoyu</a> deneyin, sonra <a href="/#pilot">30 günlük ücretsiz pilot</a> formunu doldurun.</p>
    </Belge>
  );
}
