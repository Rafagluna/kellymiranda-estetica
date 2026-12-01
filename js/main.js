$(function () {
  var INTRO_MS = 3000;
  var $body = $('body'), $win = $(window);

  /* ---------- Intro ---------- */
  var introDone = false;
  function endIntro() {
    if (introDone) return;
    introDone = true;
    $('#intro').addClass('out');
    $body.removeClass('is-loading').addClass('loaded');
    setTimeout(function () { $('#intro').remove(); }, 700);
  }
  // 2,5s de animação + 0,5s de fade = 3s
  setTimeout(endIntro, INTRO_MS - 500);
  $('#intro').on('click', endIntro); // permite pular

  /* ---------- Faixa contínua ---------- */
  var $trilho = $('.ticker-track');
  var itens = $trilho.html().trim().replace(/>\s+</g, '><');
  var larguraFaixa = 0;
  function montarFaixa() {
    var $grupo = $('<div class="ticker-grupo">').html(itens);
    $trilho.empty().append($grupo);
    var base = $grupo.width();
    if (!base) return;
    // cada grupo precisa ser mais largo que a tela para nunca aparecer vazio
    larguraFaixa = $win.width();
    $grupo.html(new Array(Math.ceil(larguraFaixa / base) + 1).join(itens));
    $trilho.append($grupo.clone());
    $trilho.css('animation-duration', $grupo.width() / 60 + 's'); // 60px por segundo em qualquer tela
  }
  montarFaixa();
  if (document.fonts) document.fonts.ready.then(montarFaixa);
  $win.on('resize', function () { if ($win.width() !== larguraFaixa) montarFaixa(); });

  /* ---------- Procedimentos ---------- */
  $.each(PROCEDIMENTOS, function (_, p) {
    var $card = $('<article class="card reveal">').attr('data-cat', p.cat);
    var $foto = $('<div class="card-foto">').append($('<img loading="lazy">').attr({ src: 'img/' + p.img + '.jpg', alt: p.nome }));
    if (p.selo) $foto.append($('<span class="selo">').text(p.selo));
    var $preco = $('<div class="preco">');
    if (p.preco) $preco.append($('<small>').text('Investimento'), $('<b>').text(p.preco));
    else $preco.append($('<small>').text('Investimento'), $('<b>').text('Sob avaliação'));
    if (p.detalhe) $preco.append($('<i>').text(p.detalhe));
    $card.append($foto, $('<div class="card-corpo">').append(
      $('<p class="chamada">').text(p.chamada),
      $('<h3>').text(p.nome),
      $('<p>').text(p.texto),
      $preco,
      $('<a class="btn btn-line">').text('Quero esse').attr('data-wpp', 'Olá, Kelly! Tenho interesse em: ' + p.nome + '.')
    )).appendTo('#cards');
  });

  $('.filtros button').on('click', function () {
    var f = $(this).data('f');
    $('.filtros button').removeClass('on').attr('aria-pressed', 'false');
    $(this).addClass('on').attr('aria-pressed', 'true');
    $('#cards .card').each(function () {
      var mostra = f === 'todos' || $(this).data('cat') === f;
      $(this).toggle(mostra).toggleClass('visible', mostra);
    });
  });

  /* ---------- Antes e depois ---------- */
  $.each(RESULTADOS, function (_, r) {
    var src = 'img/' + r.img + '.jpg';
    $('<figure class="caso reveal">').append(
      $('<button type="button" class="caso-foto">').attr('aria-label', 'Ampliar: ' + r.titulo).append(
        $('<img loading="lazy">').attr({ src: src, alt: 'Antes e depois: ' + r.titulo }),
        '<span class="tag antes">Antes</span><span class="tag depois">Depois</span>'
      ),
      $('<figcaption>').append($('<h3>').text(r.titulo), $('<p>').text(r.texto),
        $('<a class="btn btn-gold">').text('Quero esse resultado').attr('data-wpp', 'Olá, Kelly! Vi o antes e depois de "' + r.titulo + '" e quero uma avaliação.'))
    ).appendTo('#galeria');
  });

  var zoom = document.getElementById('zoom');
  $('#galeria').on('click', '.caso-foto', function () {
    var $img = $(this).find('img');
    $(zoom).find('img').attr({ src: $img.attr('src'), alt: $img.attr('alt') });
    zoom.showModal();
  });
  $(zoom).on('click', function (e) { if (e.target !== $(this).find('img')[0]) zoom.close(); });

  /* ---------- Links do WhatsApp ---------- */
  $('[data-wpp]').each(function () {
    $(this).attr({ href: 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent($(this).attr('data-wpp')), target: '_blank', rel: 'noopener' });
  });

  /* ---------- Menu ---------- */
  var $header = $('.site-header'), $toggle = $('.nav-toggle');
  function menu(aberto) {
    $header.toggleClass('open', aberto);
    $toggle.attr({ 'aria-expanded': aberto, 'aria-label': aberto ? 'Fechar menu' : 'Abrir menu' });
  }
  $toggle.on('click', function () { menu(!$header.hasClass('open')); });
  $('.main-nav a').on('click', function () { menu(false); });
  $(document).on('keydown', function (e) { if (e.key === 'Escape') menu(false); });

  /* ---------- Revelar ao rolar ---------- */
  if ('IntersectionObserver' in window) {
    var obs = new IntersectionObserver(function (itens) {
      $.each(itens, function (_, i) {
        if (i.isIntersecting) { $(i.target).addClass('visible'); obs.unobserve(i.target); }
      });
    }, { threshold: 0.12 });
    $('.reveal').each(function () { obs.observe(this); });
  } else {
    $('.reveal').addClass('visible');
  }

  $win.on('scroll', function () { $header.toggleClass('scrolled', $win.scrollTop() > 30); });
});
