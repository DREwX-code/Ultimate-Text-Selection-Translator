import { extendLabels } from './additional.js';

export const aboutTranslations = {
    en: ['About UTST', 'Open-source project · Apache-2.0', 'Tools and dependencies', 'Libraries', 'Services'],
    fr: ['À propos d’UTST', 'Projet open source · Apache-2.0', 'Outils et dépendances', 'Bibliothèques', 'Services'],
    es: ['Acerca de UTST', 'Proyecto de código abierto · Apache-2.0', 'Herramientas y dependencias', 'Bibliotecas', 'Servicios'],
    de: ['Über UTST', 'Open-Source-Projekt · Apache-2.0', 'Werkzeuge und Abhängigkeiten', 'Bibliotheken', 'Dienste'],
    it: ['Informazioni su UTST', 'Progetto open source · Apache-2.0', 'Strumenti e dipendenze', 'Librerie', 'Servizi'],
    pt: ['Sobre o UTST', 'Projeto de código aberto · Apache-2.0', 'Ferramentas e dependências', 'Bibliotecas', 'Serviços'],
    ru: ['Об UTST', 'Проект с открытым исходным кодом · Apache-2.0', 'Инструменты и зависимости', 'Библиотеки', 'Сервисы'],
    zh: ['关于 UTST', '开源项目 · Apache-2.0', '工具和依赖项', '库', '服务'],
    ja: ['UTST について', 'オープンソースプロジェクト · Apache-2.0', 'ツールと依存関係', 'ライブラリ', 'サービス'],
    ar: ['حول UTST', 'مشروع مفتوح المصدر · Apache-2.0', 'الأدوات والتبعيات', 'المكتبات', 'الخدمات'],
    hi: ['UTST के बारे में', 'ओपन सोर्स प्रोजेक्ट · Apache-2.0', 'टूल और निर्भरताएँ', 'लाइब्रेरी', 'सेवाएँ'],
    ko: ['UTST 소개', '오픈 소스 프로젝트 · Apache-2.0', '도구 및 종속성', '라이브러리', '서비스'],
    tr: ['UTST hakkında', 'Açık kaynaklı proje · Apache-2.0', 'Araçlar ve bağımlılıklar', 'Kütüphaneler', 'Hizmetler'],
    nl: ['Over UTST', 'Open-sourceproject · Apache-2.0', 'Tools en afhankelijkheden', 'Bibliotheken', 'Diensten'],
    pl: ['O UTST', 'Projekt open source · Apache-2.0', 'Narzędzia i zależności', 'Biblioteki', 'Usługi'],
    id: ['Tentang UTST', 'Proyek sumber terbuka · Apache-2.0', 'Alat dan dependensi', 'Pustaka', 'Layanan'],
    vi: ['Giới thiệu UTST', 'Dự án mã nguồn mở · Apache-2.0', 'Công cụ và thư viện phụ thuộc', 'Thư viện', 'Dịch vụ'],
    uk: ['Про UTST', 'Проєкт із відкритим кодом · Apache-2.0', 'Інструменти та залежності', 'Бібліотеки', 'Сервіси'],
    he: ['על UTST', 'פרויקט קוד פתוח · Apache-2.0', 'כלים ותלויות', 'ספריות', 'שירותים']
};

export const communityTranslations = {
            en: ['Contribute', 'Issues and suggestions'], fr: ['Contribuer', 'Problèmes et suggestions'],
            es: ['Contribuir', 'Problemas y sugerencias'], de: ['Mitwirken', 'Probleme und Vorschläge'],
            it: ['Contribuisci', 'Problemi e suggerimenti'], pt: ['Contribuir', 'Problemas e sugestões'],
            nl: ['Bijdragen', 'Problemen en suggesties'], ja: ['貢献する', '問題と提案'], zh: ['参与贡献', '问题与建议'],
            ru: ['Внести вклад', 'Проблемы и предложения'], ar: ['المساهمة', 'المشكلات والاقتراحات'],
            hi: ['योगदान दें', 'समस्याएँ और सुझाव'], ko: ['기여하기', '문제 및 제안'], tr: ['Katkıda bulun', 'Sorunlar ve öneriler'],
            pl: ['Współtwórz', 'Problemy i sugestie'], id: ['Berkontribusi', 'Masalah dan saran'],
            vi: ['Đóng góp', 'Vấn đề và đề xuất'], uk: ['Зробити внесок', 'Проблеми та пропозиції'], he: ['לתרום', 'בעיות והצעות']
};

extendLabels(aboutTranslations, 'aboutTranslations');
extendLabels(communityTranslations, 'communityTranslations');
