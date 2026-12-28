# TaskFlow Panel

[![CI](https://github.com/ulascancmgl/web-gelistirme-taskflow/actions/workflows/ci.yml/badge.svg)](https://github.com/ulascancmgl/web-gelistirme-taskflow/actions/workflows/ci.yml)
[![Security](https://github.com/ulascancmgl/web-gelistirme-taskflow/actions/workflows/security.yml/badge.svg)](https://github.com/ulascancmgl/web-gelistirme-taskflow/actions/workflows/security.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue)](LICENSE)

**Türkçe** · [English](README.en.md)

TaskFlow Panel, mobil uygulama geliştiren bir ekibin görev panosudur. Görev modeli
[TaskFlow API](https://github.com/ulascancmgl/backend-gelistirme-taskflow) ile uyumludur.
Web Geliştirme; JavaScript eğitiminin bitirme projesidir.

**Canlı uygulama:** https://ulascancmgl.github.io/web-gelistirme-taskflow/

![Görev panosu](docs/ekran-goruntuleri/01-gorev-listeleme.png)

## Özellikler

- **Ekleme:** başlık, açıklama, öncelik, durum ve atanan kişi; hatalı alanlar formda gösterilir
- **Listeleme:** duruma göre üç sütun, her sütunda önce yüksek öncelikli görevler
- **Güncelleme:** formdan tüm alanlar, kart üzerinden doğrudan durum
- **Silme:** onay penceresiyle
- **Arama ve filtre:** Türkçe karaktere duyarsız arama, öncelik filtresi
- **LocalStorage:** görevler tarayıcıda saklanır, açık sekmeler arasında eşitlenir
- **Telefon ve klavye kullanımı:** dar ekranda tek sütun, klavyeyle tam kullanım

Veriler yalnızca kullanılan tarayıcıda durur; sunucu ve kullanıcı hesabı yoktur, API'ye bağlanmaz.

## Ekran görüntüleri

| Ekleme | Güncelleme |
|---|---|
| ![Görev ekleme](docs/ekran-goruntuleri/02-gorev-ekleme.png) | ![Görev güncelleme](docs/ekran-goruntuleri/03-gorev-guncelleme.png) |

| Silme | Arama |
|---|---|
| ![Görev silme](docs/ekran-goruntuleri/04-gorev-silme.png) | ![Arama](docs/ekran-goruntuleri/05-arama.png) |

## Kurulum

[Node.js](https://nodejs.org) 22.13 veya üzeri gerekir.

```bash
git clone https://github.com/ulascancmgl/web-gelistirme-taskflow.git
cd web-gelistirme-taskflow
npm install
npm run dev
```

Uygulama `http://localhost:5173` adresinde açılır.

| Komut | Açıklama |
|---|---|
| `npm run dev` | Geliştirme sunucusu |
| `npm run build` | `dist/` klasörüne üretim derlemesi |
| `npm run lint` | Kod denetimi |
| `npm test` | Testler |

## Klasör yapısı

| Klasör | İçerik |
|---|---|
| `src/components` | Tekrar kullanılan arayüz parçaları |
| `src/pages` | Sayfalar |
| `src/hooks` | React ile görev deposu arasındaki bağlantı |
| `src/services` | LocalStorage'a okuma ve yazma |
| `src/utils` | Doğrulama, sıralama ve arama |
| `src/interfaces` | Görev modeli (JSDoc tipleri ve sabitler) |

## Yayın

Uygulama GitHub Pages üzerinde yayındadır. `main` dalına gönderilen her değişiklik, testler geçerse otomatik yayınlanır.

Yayın için önce Netlify denendi. Ancak Netlify hesabı, giriş sırasında "Your account has been suspended" mesajıyla
askıya alınmış göründüğü için (28.12.2026) yönergedeki "Netlify veya muadili" seçeneğine uygun olarak GitHub Pages
kullanıldı.

<img src="docs/yayin/netlify-hesap-askida.png" alt="Netlify ekranı: Your account has been suspended. Please contact support for assistance." width="360">

**Teknolojiler:** React, Vite, Tailwind CSS
