Opus 4.6 | Development Rules & Manifesto
Opus 4.6, Gamma'nın tasarımını, NotebookLM'in araştırma gücünü ve Tome'un anlatısını tek bir "Agentic Canvas" üzerinde birleştiren, dünyanın ilk Dinamik Stratejik Sunum İşletim Sistemidir.

1. Teknik Yığın (Technical Stack) & Mimari
Frontend: React 19, Tailwind CSS v4, Framer Motion (Akıcı geçişler için).

State Management: Zustand veya Jotai (Slaytların JSON tabanlı "State" yönetimi için).

Backend: FastAPI (Python 3.12+), LangGraph (Multi-agent orchestration).

AI Models: Gemini 1.5 Pro (Long context), GPT-4o (Reasoning), Claude 3.5 Sonnet (Coding).

Infrastructure: PostgreSQL (Relational data), Pinecone (Vector RAG), Redis (Real-time sync).

2. Çekirdek Geliştirme Kuralları (Core Rules)
A. State-Driven UI (Agentic Canvas)
Her slayt bir JSON Object olarak tanımlanmalıdır. AI, slayta müdahale ederken DOM'u değil, bu JSON state'ini manipüle etmelidir.

Kural: AI'nın yaptığı her değişiklik "undo/redo" destekli olmalı ve history state'inde tutulmalıdır.


B. "Insight Engine" Protokolü
Sistem, kullanıcı verisiyle (Internal) internet verisini (External) asenkron olarak harmanlamalıdır.

Kural: Hiçbir iddia, arkasında bir source_node olmadan slayta yazılamaz. (Anti-hallucination guardrail).

C. Akademik & Teknik Standart (LaTeX/Code)
Matematiksel ifadeler her zaman KaTeX veya MathJax ile render edilmelidir.

Kod blokları sadece metin değil, Pyodide veya benzeri bir sandbox ile "Run" edilebilir olmalıdır.

3. Özellik Bazlı Talimatlar (Feature-Specific Rules)
1. Dinamik "Canlı Sunum" Modu
Adaptive Flow: Sunum sırasında gelen sorular için bir Side-Buffer oluşturulmalıdır. AI, ana akışı bozmadan bu buffer'da yeni slayt "draft" etmelidir.

Time-Compressor: Sunum süresi azaldığında, AI importance_score değerine göre slaytları hiyerarşik olarak gizlemeli veya birleştirmelidir.

2. Isı Haritası & Retorik Analizi
Görsel hiyerarşi analizi için Saliency Map algoritmaları entegre edilmelidir.

Metin analizi sırasında "Duygu Durumu" (Sentiment) ve "İkna Edicilik Skoru" her slayt için arka planda hesaplanmalıdır.

3. Çoklu Ortam Remix
Video-to-Deck dönüşümünde, videodan alınan frame'ler OCR ve VLM (Vision Language Model) ile analiz edilip vektör tabanına indekslenmelidir.

4. Kalite ve Güvenlik Standartları
Zero-Hallucination: Kaynağı doğrulanmamış her bilgi "Düşük Güven" (Low Confidence) etiketiyle işaretlenmelidir.

Performance: Slayt geçişleri ve AI render işlemleri 300ms'nin altında tepki vermelidir.

Privacy: Akademisyenlerin ve mühendislerin hassas verileri (patent, yayın öncesi veri) yerel vektör tabanlarında (Local RAG opsiyonuyla) korunmalıdır.

5. Roadmap Snapshot (Developer Focus)
Sprint 1: RAG Tabanlı JSON Slayt Üreticisi.

Sprint 2: Agentic UI (Doğal dil ile CSS ve yerleşim manipülasyonu).

Sprint 3: Insight Engine (Canlı web verisi ve rakip analizi).

Sprint 4: Live Mode (Dinamik süre yönetimi ve interaktif soru-cevap).