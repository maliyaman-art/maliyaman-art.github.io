# M.Ali Yaman — Portfolyo sitesi

Statik site (HTML/CSS/JS), GitHub Pages için hazır. Framework yok.

## Yapı
```
index.html      Ana sayfa: işlerin grid'i
work.html       İş detay sayfası (work.html?id=post-ruhban-26 gibi)
about.html      Hakkında, CV, iletişim
css/style.css   Tüm stil
js/works.js     TÜM İÇERİK (metinler, görseller, video ID'leri, CV, sosyal medya)
js/main.js      Sayfaları works.js'ten üretir
images/<iş-id>/ Görseller
serve.ps1       Yerel önizleme sunucusu
```

## İçerik düzenleme: Panel
1. Sunucuyu başlat (aşağıda), tarayıcıda **http://localhost:8080/admin.html** aç.
2. Soldan iş / kategori / bölüm / Hakkında seç; yazıları düzenle, fotoğrafları sürükle-bırak.
3. **Kaydet** (Ctrl+S). Panel `js/works.js` dosyasını yazar, fotoğrafları `images/` altına koyar.
4. Her kayıtta eski `works.js` `.admin-backups/` klasörüne yedeklenir (GitHub'a gitmez).

Panel sadece kendi bilgisayarında çalışır; GitHub'daki sitede kaydetme yoktur.
İstersen `js/works.js` elle de düzenlenebilir.

## Yerel önizleme
```
powershell -ExecutionPolicy Bypass -File serve.ps1
```
Tarayıcıda http://localhost:8080 aç.

## Yayınlama (GitHub Pages)
1. `kullaniciadi.github.io` adında public repo aç, bu klasörün içeriğini köke yükle.
2. Settings → Pages → Source: `main` branch, `/ (root)`.
3. Domain alınınca: köke `CNAME` dosyası (içinde sadece domain), Settings → Pages → Custom domain,
   DNS'te `@` için A kayıtları 185.199.108.153 / .109.153 / .110.153 / .111.153, `www` için CNAME `kullaniciadi.github.io`,
   sonra Enforce HTTPS.
