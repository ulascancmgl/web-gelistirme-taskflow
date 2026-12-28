# TaskFlow Panel

[![CI](https://github.com/ulascancmgl/web-gelistirme-taskflow/actions/workflows/ci.yml/badge.svg)](https://github.com/ulascancmgl/web-gelistirme-taskflow/actions/workflows/ci.yml)
[![Security](https://github.com/ulascancmgl/web-gelistirme-taskflow/actions/workflows/security.yml/badge.svg)](https://github.com/ulascancmgl/web-gelistirme-taskflow/actions/workflows/security.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue)](LICENSE)

**Türkçe** · [English](README.en.md)

TaskFlow Panel, mobil uygulama geliştiren bir ekibin görev panosudur. Görev modeli
[TaskFlow API](https://github.com/ulascancmgl/backend-gelistirme-taskflow) ile uyumludur.
Web Geliştirme; JavaScript eğitiminin bitirme projesidir.

> Proje geliştirme aşamasındadır. Şu an boş pano görünümü hazırdır; görev ekleme, listeleme, güncelleme, silme ve
> LocalStorage kaydı sonraki aşamalarda eklenecektir.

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
| `src/interfaces` | Görev modeli (JSDoc tipleri ve sabitler) |

**Teknolojiler:** React, Vite, Tailwind CSS
