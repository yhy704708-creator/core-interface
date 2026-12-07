/* --- modules/app/01-locale.js --- */
const Locale11 = (() => {
  const codes = [
      'en',
      'ar',
      'fr',
      'es',
      'de',
      'it',
      'pt',
      'tr',
      'ja',
      'zh',
      'ru',
      'hi',
      'ur',
      'fa',
      'id',
      'ms',
      'bn',
      'ko',
      'nl',
      'pl',
      'sv',
      'sw',
    ],
    names = [
      'English',
      'عربي',
      'Français',
      'Español',
      'Deutsch',
      'Italiano',
      'Português',
      'Türkçe',
      '日本語',
      '简体中文',
      'Русский',
      'हिन्दी',
      'اردو',
      'فارسی',
      'Bahasa Indonesia',
      'Bahasa Melayu',
      'বাংলা',
      '한국어',
      'Nederlands',
      'Polski',
      'Svenska',
      'Kiswahili',
    ];
  const table = new Map();
  for (const line of `Search|بحث|Rechercher|Buscar|Suchen|Cerca|Pesquisar|Ara|検索|搜索
Search across Core…|ابحث في كور…|Rechercher dans Core…|Buscar en Core…|Core durchsuchen…|Cerca in Core…|Pesquisar no Core…|Core’da ara…|Core で検索…|在 Core 中搜索…
Search images…|ابحث عن صور…|Rechercher des images…|Buscar imágenes…|Bilder suchen…|Cerca immagini…|Pesquisar imagens…|Görsel ara…|画像を検索…|搜索图片…
Images|صور|Images|Imágenes|Bilder|Immagini|Imagens|Görseller|画像|图片
All|الكل|Tout|Todo|Alle|Tutti|Tudo|Tümü|すべて|全部
Categories|التصنيفات|Catégories|Categorías|Kategorien|Categorie|Categorias|Kategoriler|カテゴリー|分类
Videos|فيديو|Vidéos|Vídeos|Videos|Video|Vídeos|Videolar|動画|视频
News|الأخبار|Actualités|Noticias|Nachrichten|Notizie|Notícias|Haberler|ニュース|新闻
Maps|خرائط|Cartes|Mapas|Karten|Mappe|Mapas|Haritalar|地図|地图
Shopping|تسوّق|Achats|Compras|Einkaufen|Acquisti|Compras|Alışveriş|ショッピング|购物
Books|كتب|Livres|Libros|Bücher|Libri|Livros|Kitaplar|書籍|图书
Places|أماكن|Lieux|Lugares|Orte|Luoghi|Lugares|Yerler|場所|地点
Finance|المال|Finance|Finanzas|Finanzen|Finanza|Finanças|Finans|金融|财经
Apps|التطبيقات|Applications|Aplicaciones|Apps|App|Aplicativos|Uygulamalar|アプリ|应用
More|المزيد|Plus|Más|Mehr|Altro|Mais|Daha fazla|その他|更多
Back|رجوع|Retour|Volver|Zurück|Indietro|Voltar|Geri|戻る|返回
Close|إغلاق|Fermer|Cerrar|Schließen|Chiudi|Fechar|Kapat|閉じる|关闭
Done|تم|Terminé|Listo|Fertig|Fatto|Pronto|Bitti|完了|完成
Search results|نتائج البحث|Résultats de recherche|Resultados de búsqueda|Suchergebnisse|Risultati di ricerca|Resultados da pesquisa|Arama sonuçları|検索結果|搜索结果
Search windows|نوافذ البحث|Fenêtres de recherche|Ventanas de búsqueda|Suchfenster|Finestre di ricerca|Janelas de pesquisa|Arama pencereleri|検索ウィンドウ|搜索窗口
Recent|عمليات البحث الأخيرة|Recherches récentes|Búsquedas recientes|Letzte Suchen|Ricerche recenti|Pesquisas recentes|Son aramalar|最近の検索|最近搜索
Suggestions|اقتراحات|Suggestions|Sugerencias|Vorschläge|Suggerimenti|Sugestões|Öneriler|候補|搜索建议
Trending|بحث شائع|Tendances|Tendencias|Im Trend|Tendenze|Em alta|Popüler|トレンド|热门
No recent searches|لا توجد عمليات بحث سابقة|Aucune recherche récente|Sin búsquedas recientes|Keine letzten Suchen|Nessuna ricerca recente|Nenhuma pesquisa recente|Son arama yok|最近の検索はありません|暂无最近搜索
Voice search|البحث الصوتي|Recherche vocale|Búsqueda por voz|Sprachsuche|Ricerca vocale|Pesquisa por voz|Sesli arama|音声検索|语音搜索
Visual search|البحث المرئي|Recherche visuelle|Búsqueda visual|Visuelle Suche|Ricerca visiva|Pesquisa visual|Görsel arama|画像から検索|以图搜图
Language|اللغة|Langue|Idioma|Sprache|Lingua|Idioma|Dil|言語|语言
Sign in|تسجيل الدخول|Connexion|Iniciar sesión|Anmelden|Accedi|Entrar|Oturum aç|ログイン|登录
Search views|تبويبات البحث|Types de recherche|Tipos de búsqueda|Suchansichten|Tipi di ricerca|Tipos de pesquisa|Arama türleri|検索の種類|搜索类型
Clear search|مسح البحث|Effacer|Borrar búsqueda|Suche löschen|Cancella ricerca|Limpar pesquisa|Aramayı temizle|検索を消去|清除搜索
Retry|أعد المحاولة|Réessayer|Reintentar|Erneut versuchen|Riprova|Tentar novamente|Tekrar dene|再試行|重试
Show more|عرض المزيد|Afficher plus|Mostrar más|Mehr anzeigen|Mostra altro|Mostrar mais|Daha fazla göster|もっと見る|显示更多
Image library|مكتبة الصور|Photothèque|Biblioteca visual|Bildbibliothek|Biblioteca immagini|Biblioteca de imagens|Görsel kitaplığı|画像ライブラリ|图片库
Collections|مجموعات|Collections|Colecciones|Sammlungen|Raccolte|Coleções|Koleksiyonlar|コレクション|合集
General images|صور عامة|Images générales|Imágenes generales|Allgemeine Bilder|Immagini generiche|Imagens gerais|Genel görseller|一般画像|综合图片
Historical images|صور تاريخية|Images historiques|Imágenes históricas|Historische Bilder|Immagini storiche|Imagens históricas|Tarihî görseller|歴史写真|历史影像
Icons & symbols|أيقونات ورموز|Icônes et symboles|Iconos y símbolos|Icons und Symbole|Icone e simboli|Ícones e símbolos|Simgeler ve semboller|アイコンと記号|图标与符号
Anime & illustration|أنمي ورسوم|Anime et dessins|Anime e ilustración|Anime und Illustration|Anime e disegni|Anime e ilustração|Anime ve çizim|アニメ・イラスト|动漫与插画
Wallpapers|خلفيات|Fonds d’écran|Fondos de pantalla|Hintergründe|Sfondi|Papéis de parede|Duvar kâğıtları|壁紙|壁纸
People & portraits|الأشخاص والبورتريه|Personnes et portraits|Personas y retratos|Menschen und Porträts|Persone e ritratti|Pessoas e retratos|İnsanlar ve portreler|人物と肖像|人物肖像
Animals|حيوانات|Animaux|Animales|Tiere|Animali|Animais|Hayvanlar|動物|动物
Nature|طبيعة|Nature|Naturaleza|Natur|Natura|Natureza|Doğa|自然|自然
Art & design|الفن والتصميم|Art et design|Arte y diseño|Kunst und Design|Arte e design|Arte e design|Sanat ve tasarım|アートとデザイン|艺术与设计
Places & architecture|الأماكن والعمارة|Lieux et architecture|Lugares y arquitectura|Orte und Architektur|Luoghi e architettura|Lugares e arquitetura|Yerler ve mimari|場所と建築|地点与建筑
Explore collections|تصفّح المجموعات|Explorer les collections|Explorar colecciones|Sammlungen entdecken|Esplora le raccolte|Explorar coleções|Koleksiyonları keşfet|コレクションを見る|浏览合集
All collections|كل المجموعات|Toutes les collections|Todas las colecciones|Alle Sammlungen|Tutte le raccolte|Todas as coleções|Tüm koleksiyonlar|すべてのコレクション|所有合集
Search this collection|ابحث في هذه المجموعة|Rechercher dans cette collection|Buscar en esta colección|Diese Sammlung durchsuchen|Cerca in questa raccolta|Pesquisar nesta coleção|Bu koleksiyonda ara|このコレクション内を検索|在此合集中搜索
Image results|نتائج الصور|Résultats en images|Resultados de imágenes|Bildergebnisse|Risultati immagini|Resultados de imagens|Görsel sonuçları|画像検索結果|图片结果
Wikipedia images|صور من ويكيبيديا|Images de Wikipédia|Imágenes de Wikipedia|Bilder aus Wikipedia|Immagini da Wikipedia|Imagens da Wikipédia|Vikipedi görselleri|ウィキペディアの画像|维基百科图片
Open Images|انتقل إلى الصور|Voir les images|Ver imágenes|Bilder öffnen|Vedi immagini|Ver imagens|Görselleri aç|画像を見る|查看图片
View collection|عرض المجموعة|Voir la collection|Ver colección|Sammlung ansehen|Vedi raccolta|Ver coleção|Koleksiyonu aç|コレクションを開く|查看合集
Previous|السابق|Précédent|Anterior|Zurück|Precedente|Anterior|Önceki|前へ|上一个
Next|التالي|Suivant|Siguiente|Weiter|Successivo|Próximo|Sonraki|次へ|下一个
Loading…|جارٍ التحميل…|Chargement…|Cargando…|Wird geladen…|Caricamento…|Carregando…|Yükleniyor…|読み込み中…|正在加载…
No matching images|لا توجد صور مطابقة|Aucune image correspondante|No hay imágenes coincidentes|Keine passenden Bilder|Nessuna immagine corrispondente|Nenhuma imagem correspondente|Eşleşen görsel yok|一致する画像はありません|没有匹配图片
Sources unavailable|تعذّر الوصول إلى المصادر|Sources indisponibles|Fuentes no disponibles|Quellen nicht erreichbar|Fonti non disponibili|Fontes indisponíveis|Kaynaklara ulaşılamadı|ソースを取得できません|来源暂时不可用
Offline preview|معاينة بلا اتصال|Aperçu hors ligne|Vista sin conexión|Offline-Vorschau|Anteprima offline|Prévia offline|Çevrimdışı önizleme|オフライン表示|离线预览
End of results|نهاية النتائج|Fin des résultats|Fin de los resultados|Ende der Ergebnisse|Fine dei risultati|Fim dos resultados|Sonuçların sonu|結果は以上です|已到末尾
Load more images|تحميل صور إضافية|Charger plus d’images|Cargar más imágenes|Weitere Bilder laden|Carica altre immagini|Carregar mais imagens|Daha fazla görsel yükle|さらに画像を読み込む|加载更多图片
Open original|افتح الأصل|Ouvrir l’original|Abrir original|Original öffnen|Apri originale|Abrir original|Orijinali aç|元画像を開く|打开原图
Source page|صفحة المصدر|Page source|Página de origen|Quellseite|Pagina di origine|Página de origem|Kaynak sayfası|出典ページ|来源页面
License|الترخيص|Licence|Licencia|Lizenz|Licenza|Licença|Lisans|ライセンス|许可协议
Check source terms|راجع شروط المصدر|Consulter les conditions|Consultar condiciones|Bedingungen der Quelle prüfen|Verifica le condizioni|Consultar os termos|Kaynak koşullarına bak|利用条件を確認|查看来源条款
Copy link|نسخ الرابط|Copier le lien|Copiar enlace|Link kopieren|Copia link|Copiar link|Bağlantıyı kopyala|リンクをコピー|复制链接
Download|تنزيل|Télécharger|Descargar|Herunterladen|Scarica|Baixar|İndir|ダウンロード|下载
Copied|تم النسخ|Copié|Copiado|Kopiert|Copiato|Copiado|Kopyalandı|コピーしました|已复制
Download ready|الملف جاهز|Fichier prêt|Archivo listo|Download bereit|File pronto|Arquivo pronto|Dosya hazır|ファイルの準備完了|文件已就绪
Use the original link to save this image.|افتح الأصل لحفظ هذه الصورة من موقعها.|Ouvrez l’original pour enregistrer l’image.|Abre el original para guardar la imagen.|Das Original zum Speichern öffnen.|Apri l’originale per salvare l’immagine.|Abra o original para salvar a imagem.|Kaydetmek için orijinali açın.|元画像を開いて保存してください。|请打开原图后保存。
Open in browser|فتح في المتصفح|Ouvrir dans le navigateur|Abrir en el navegador|Im Browser öffnen|Apri nel browser|Abrir no navegador|Tarayıcıda aç|ブラウザーで開く|在浏览器中打开
Choose a source|اختر المصدر|Choisir une source|Elegir fuente|Quelle wählen|Scegli una fonte|Escolher fonte|Kaynak seç|ソースを選ぶ|选择来源
Upload on the provider’s site|ارفع الصورة في موقع الخدمة|Importer sur le site du service|Subir en el sitio del servicio|Beim Anbieter hochladen|Carica sul sito del servizio|Enviar no site do serviço|Sağlayıcıda yükle|サービスのサイトでアップロード|在服务商网站上传
Upload using the image button inside Bing.|اضغط زر الصورة داخل Bing لرفع صورتك.|Utilisez le bouton image dans Bing.|Usa el botón de imagen de Bing.|Die Bild-Schaltfläche in Bing verwenden.|Usa il pulsante immagine in Bing.|Use o botão de imagem no Bing.|Bing’deki görsel düğmesini kullanın.|Bing 内の画像ボタンでアップロード。|使用必应内的图片按钮上传。
The provider opens in a separate tab.|الخدمة تفتح في تبويب منفصل.|Le service s’ouvre dans un autre onglet.|El servicio se abre en otra pestaña.|Der Anbieter öffnet sich in einem neuen Tab.|Il servizio si apre in una nuova scheda.|O serviço abre em outra aba.|Hizmet yeni sekmede açılır.|別のタブでサービスが開きます。|服务将在新标签页打开。
Camera|الكاميرا|Appareil photo|Cámara|Kamera|Fotocamera|Câmera|Kamera|カメラ|相机
Take photo|التقط صورة|Prendre une photo|Tomar foto|Foto aufnehmen|Scatta foto|Tirar foto|Fotoğraf çek|撮影|拍照
Use camera on this device|استخدم كاميرا الجهاز|Utiliser la caméra de cet appareil|Usar la cámara del dispositivo|Gerätekamera verwenden|Usa la fotocamera del dispositivo|Usar a câmera do dispositivo|Cihaz kamerasını kullan|端末のカメラを使う|使用设备相机
Camera unavailable. You can upload on the provider’s site.|تعذّرت الكاميرا. يمكنك الرفع من موقع الخدمة.|Caméra indisponible. Importez sur le site du service.|Cámara no disponible. Sube la imagen en el sitio del servicio.|Kamera nicht verfügbar. Beim Anbieter hochladen.|Fotocamera non disponibile. Carica sul sito del servizio.|Câmera indisponível. Envie no site do serviço.|Kamera kullanılamıyor. Sağlayıcıda yükleyin.|カメラを使えません。サービスのサイトでアップロードしてください。|相机不可用，请在服务商网站上传。
Local photo only. Save it, then choose one provider.|الصورة على جهازك فقط. احفظها ثم ارفعها عند الخدمة التي تختارها.|Photo locale. Enregistrez-la puis choisissez un service.|Foto local. Guárdala y elige un servicio.|Nur lokal. Speichern und einen Anbieter wählen.|Foto locale. Salvala e scegli un servizio.|Foto local. Salve e escolha um serviço.|Fotoğraf cihazda. Kaydedip bir hizmet seçin.|端末内のみ。保存してサービスを選んでください。|照片仅保存在本机。请先保存，再选择服务。
Search brief|موجز البحث|Résumé de recherche|Resumen de búsqueda|Suchüberblick|Sintesi della ricerca|Resumo da pesquisa|Arama özeti|検索の概要|搜索摘要
Brief unavailable|لم يتوفّر موجز موثّق|Résumé non disponible|Resumen no disponible|Kein belegter Überblick|Sintesi non disponibile|Resumo indisponível|Özet hazırlanamadı|概要を取得できません|暂无可靠摘要
Sources|المصادر|Sources|Fuentes|Quellen|Fonti|Fontes|Kaynaklar|出典|来源
Automatic brief|موجز تلقائي|Résumé automatique|Resumen automático|Automatische Zusammenfassung|Sintesi automatica|Resumo automático|Otomatik özet|自動要約|自动摘要
About Core|عن كور|À propos de Core|Acerca de Core|Über Core|Informazioni su Core|Sobre o Core|Core hakkında|Core について|关于 Core
Welcome to Core|مرحبًا بك في كور|Bienvenue sur Core|Te damos la bienvenida a Core|Willkommen bei Core|Benvenuto in Core|Boas-vindas ao Core|Core’a hoş geldiniz|Core へようこそ|欢迎使用 Core
One ecosystem. Endless possibilities.|منظومة واحدة. إمكانيات بلا حدود.|Un écosystème. Des possibilités infinies.|Un ecosistema. Infinitas posibilidades.|Ein Ökosystem. Unzählige Möglichkeiten.|Un ecosistema. Infinite possibilità.|Um ecossistema. Infinitas possibilidades.|Tek ekosistem. Sonsuz olanak.|ひとつの世界、広がる可能性。|一个生态，无限可能。
Learn More|اعرف المزيد|En savoir plus|Más información|Mehr erfahren|Scopri di più|Saiba mais|Daha fazla bilgi|詳しく見る|了解更多
Hold the button and speak. Release to stop.|اضغط مطولًا وتكلّم. ارفع إصبعك للإيقاف.|Maintenez pour parler, relâchez pour arrêter.|Mantén pulsado para hablar y suelta para terminar.|Zum Sprechen halten, zum Beenden loslassen.|Tieni premuto per parlare e rilascia per terminare.|Segure para falar e solte para parar.|Konuşmak için basılı tutun, bitirmek için bırakın.|押しながら話し、離して停止します。|按住说话，松开停止。
Listening…|أستمع…|Écoute…|Escuchando…|Hört zu…|In ascolto…|Ouvindo…|Dinleniyor…|聞き取り中…|正在聆听…
Core index|فهرس Core|Index Core|Índice Core|Core-Index|Indice Core|Índice Core|Core dizini|Core インデックス|Core 索引
Search location|موقع البحث|Lieu de recherche|Ubicación de búsqueda|Suchstandort|Località di ricerca|Local da pesquisa|Arama konumu|検索地域|搜索地区
Set my location|تحديد موقعي|Définir ma position|Definir mi ubicación|Standort festlegen|Imposta posizione|Definir minha localização|Konumumu ayarla|現在地を設定|设置我的位置
Change location|تغيير الموقع|Changer de lieu|Cambiar ubicación|Standort ändern|Cambia posizione|Alterar local|Konumu değiştir|場所を変更|更改位置
Loading data…|جارٍ تحميل البيانات…|Chargement des données…|Cargando datos…|Daten werden geladen…|Caricamento dati…|Carregando dados…|Veriler yükleniyor…|データを読み込み中…|正在加载数据…
Not available yet|غير متاح حاليًا|Pas encore disponible|Aún no disponible|Noch nicht verfügbar|Non ancora disponibile|Ainda não disponível|Henüz kullanılamıyor|準備中|暂不可用
Video library|مكتبة الفيديو|Vidéothèque|Videoteca|Videothek|Videoteca|Videoteca|Video kitaplığı|動画ライブラリ|视频库
Audio library|مكتبة الصوتيات|Audiothèque|Audioteca|Audiothek|Audioteca|Audioteca|Ses kitaplığı|オーディオライブラリ|音频库
Search videos…|ابحث في الفيديوهات…|Rechercher des vidéos…|Buscar vídeos…|Videos suchen…|Cerca video…|Pesquisar vídeos…|Video ara…|動画を検索…|搜索视频…
Search audios…|ابحث في الصوتيات…|Rechercher des fichiers audio…|Buscar audio…|Audio suchen…|Cerca audio…|Pesquisar áudio…|Ses ara…|音声を検索…|搜索音频…
Search audio…|ابحث في الصوتيات…|Rechercher des fichiers audio…|Buscar audio…|Audio suchen…|Cerca audio…|Pesquisar áudio…|Ses ara…|音声を検索…|搜索音频…
Video results|نتائج الفيديو|Résultats vidéo|Resultados de vídeo|Videoergebnisse|Risultati video|Resultados de vídeo|Video sonuçları|動画検索結果|视频结果
Audio results|نتائج الصوتيات|Résultats audio|Resultados de audio|Audioergebnisse|Risultati audio|Resultados de áudio|Ses sonuçları|音声検索結果|音频结果
All categories|كل الأقسام|Toutes les catégories|Todas las categorías|Alle Kategorien|Tutte le categorie|Todas as categorias|Tüm kategoriler|すべてのカテゴリー|所有分类
Explore categories|تصفّح الأقسام|Explorer les catégories|Explorar categorías|Kategorien entdecken|Esplora le categorie|Explorar categorias|Kategorileri keşfet|カテゴリーを見る|浏览分类`.split(
    '\n',
  )) {
    const parts = line.split('|');
    table.set(parts[0], parts);
  }
  function tr(s, c = lang) {
    return table.get(s)?.[codes.indexOf(c)] || s || '';
  }
  function detect(q, ui = lang) {
    q = String(q || '');
    if (/[\u0600-\u06ff]/.test(q)) return 'ar';
    if (/[\u3040-\u30ff]/.test(q)) return 'ja';
    if (/[\u3400-\u9fff]/.test(q)) return ui === 'ja' ? 'ja' : 'zh';
    if (/\b(?:fotos de|imágenes|imágenes de|precio del)\b/i.test(q)) return 'es';
    if (/\b(?:photos de|images de|château|météo)\b/i.test(q)) return 'fr';
    if (/\b(?:bilder von|fotos von|wetter)\b/i.test(q)) return 'de';
    if (/\b(?:immagini di|foto di)\b/i.test(q)) return 'it';
    if (/imagens de|fotografias de/i.test(q)) return 'pt';
    if (/fotoğraflar|resimleri|görsel/i.test(q)) return 'tr';
    if (
      /\b(?:photos? of|images? of|pictures? of|what is|where is|who is|weather|the|price of)\b/i.test(
        q,
      )
    )
      return 'en';
    return ['ar', 'ja', 'zh'].includes(ui) ? 'en' : codes.includes(ui) ? ui : 'en';
  }
  return { codes, names, tr, detect };
})();
const X11 = (s) => Locale11.tr(s);
const L11 = (ar, en) => (lang === 'ar' ? ar : en);

const LANGS = Locale11.codes.map((c, i) => ({ c, n: Locale11.names[i] }));
const MORE_SVG =
  '<svg class="core-glyph core-glyph-more" viewBox="0 0 96 96" fill="none" aria-hidden="true"><defs><linearGradient id="mor-b-__U__" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fb1ff"/><stop offset="1" stop-color="#0e5fe0"/></linearGradient><linearGradient id="mor-o-__U__" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffab66"/><stop offset="1" stop-color="#f26d14"/></linearGradient><linearGradient id="mor-t-__U__" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fe6de"/><stop offset="1" stop-color="#0faca5"/></linearGradient><linearGradient id="mor-y-__U__" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe680"/><stop offset="1" stop-color="#fdc403"/></linearGradient><linearGradient id="mor-r-__U__" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2738f"/><stop offset="1" stop-color="#d13252"/></linearGradient><filter id="mor-s-__U__" x="-30%" y="-30%" width="160%" height="170%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="1.5"/><feOffset dy="1.5" result="o"/><feColorMatrix in="o" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .45 0"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><g filter="url(#mor-s-__U__)"><rect x="15" y="15" width="18" height="18" rx="5.5" fill="url(#mor-b-__U__)"/><rect x="39" y="15" width="18" height="18" rx="5.5" fill="url(#mor-o-__U__)"/><rect x="63" y="15" width="18" height="18" rx="5.5" fill="url(#mor-t-__U__)"/><rect x="15" y="39" width="18" height="18" rx="5.5" fill="url(#mor-y-__U__)"/><rect x="39" y="39" width="18" height="18" rx="5.5" fill="url(#mor-r-__U__)"/><rect x="63" y="39" width="18" height="18" rx="5.5" fill="url(#mor-b-__U__)"/><rect x="15" y="63" width="18" height="18" rx="5.5" fill="url(#mor-t-__U__)"/><rect x="39" y="63" width="18" height="18" rx="5.5" fill="url(#mor-y-__U__)"/></g><g fill="#fff" fill-opacity=".32"><rect x="17.6" y="17" width="12.8" height="5.2" rx="2.6"/><rect x="41.6" y="17" width="12.8" height="5.2" rx="2.6"/><rect x="65.6" y="17" width="12.8" height="5.2" rx="2.6"/><rect x="17.6" y="41" width="12.8" height="5.2" rx="2.6"/><rect x="41.6" y="41" width="12.8" height="5.2" rx="2.6"/><rect x="65.6" y="41" width="12.8" height="5.2" rx="2.6"/><rect x="17.6" y="65" width="12.8" height="5.2" rx="2.6"/><rect x="41.6" y="65" width="12.8" height="5.2" rx="2.6"/></g><rect x="63.8" y="63.8" width="16.4" height="16.4" rx="5" stroke="#fff" stroke-opacity=".34" stroke-width="1.6"/><path d="M67.6 72H76.4M72 67.6V76.4" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/></svg>';
