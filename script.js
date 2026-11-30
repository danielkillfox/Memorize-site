// ===== Карусель картинок внутри лицевой стороны каждой карточки =====
// Находим все карусели на странице (их шесть)
const carousels = document.querySelectorAll('.carousel');

// Обрабатываем каждую карусель отдельно, чтобы они не влияли друг на друга
carousels.forEach(function (carousel) {
  // Картинки только внутри этой карусели
  const imgs = carousel.querySelectorAll('img');

  // Кнопки только внутри этой карусели
  const nextBtn = carousel.querySelector('.next');
  const prevBtn = carousel.querySelector('.prev');

  // Индекс текущей картинки в этой карусели (0 — первая)
  let index = 0;

  // Показать картинку с номером n
  function show(n) {
    // Прячем текущую картинку: убираем класс active
    imgs[index].classList.remove('active');
    // Новый индекс; по кругу: 2 -> 0, -1 -> 1 (остаток от деления)
    index = (n + imgs.length) % imgs.length;
    // Показываем новую картинку: добавляем класс active
    imgs[index].classList.add('active');
  }

  // Кнопка «Вперёд» — следующая картинка
  nextBtn.addEventListener('click', () => show(index + 1));

  // Кнопка «Назад» — предыдущая картинка
  prevBtn.addEventListener('click', () => show(index - 1));
});

// ===== Карусель самих карточек (листание по одной карточке) =====
const cardsTrack = document.querySelector('.cards-track');
const slides = Array.from(document.querySelectorAll('.cards-track > .card-wrapper'));
const prevCardBtn = document.querySelector('.card-nav-prev');
const nextCardBtn = document.querySelector('.card-nav-next');
const dots = Array.from(document.querySelectorAll('.carousel-dot'));
const flipBtn = document.getElementById('flip-card-btn');
const cardCounter = document.getElementById('card-counter');

let cardIndex = 0;

// Расстояние между соседними карточками = ширина карточки + gap
function getStep() {
  if (slides.length < 2) return slides[0] ? slides[0].offsetWidth : 0;
  return slides[1].offsetLeft - slides[0].offsetLeft;
}

// Перевернуть/вернуть текущую карточку
function setFlipped(state) {
  const flipCard = slides[cardIndex].querySelector('.flip-card');
  flipCard.classList.toggle('is-flipped', state);
  flipBtn.textContent = state ? 'Вернуть на лицевую' : 'Перевернуть карточку';
}

// Показать карточку с номером n
function showCard(n, resetFlip = true) {
  cardIndex = (n + slides.length) % slides.length;

  // Сдвигаем дорожку так, чтобы нужная карточка оказалась в окне
  cardsTrack.style.transform = `translateX(-${cardIndex * getStep()}px)`;

  // Обновляем активную точку и счётчик
  dots.forEach(function (dot, i) {
    dot.classList.toggle('is-active', i === cardIndex);
  });
  cardCounter.textContent = `${cardIndex + 1} / ${slides.length}`;

  // При переходе к другой карточке показываем её лицевую сторону
  if (resetFlip) setFlipped(false);
}

// Стрелки
prevCardBtn.addEventListener('click', () => showCard(cardIndex - 1));
nextCardBtn.addEventListener('click', () => showCard(cardIndex + 1));

// Точки
dots.forEach(function (dot) {
  dot.addEventListener('click', () => showCard(Number(dot.dataset.index)));
});

// Кнопка переворота текущей карточки
flipBtn.addEventListener('click', () => {
  const activeFlipCard = slides[cardIndex].querySelector('.flip-card');
  setFlipped(!activeFlipCard.classList.contains('is-flipped'));
});

// Клик по самой карточке тоже переворачивает её,
// но клики по кнопкам смены картинки не должны её переворачивать
slides.forEach(function (slide, i) {
  const flipCard = slide.querySelector('.flip-card');
  flipCard.addEventListener('click', function (event) {
    if (event.target.closest('button')) return;
    if (i !== cardIndex) return;
    setFlipped(!flipCard.classList.contains('is-flipped'));
  });
});

// При изменении размера окна пересчитываем шаг, но не сбрасываем переворот
window.addEventListener('resize', () => showCard(cardIndex, false));

// Стрелки клавиатуры работают, когда фокус внутри секции с карточками
const cardsSection = document.querySelector('.main_cantain');
document.addEventListener('keydown', function (event) {
  if (!cardsSection.contains(document.activeElement)) return;

  if (event.key === 'ArrowLeft') {
    event.preventDefault();
    showCard(cardIndex - 1);
  } else if (event.key === 'ArrowRight') {
    event.preventDefault();
    showCard(cardIndex + 1);
  }
});

// Стартовое состояние
showCard(0);

// ===== Управление аудио: пауза/воспроизведение с того же места =====
// Находим элементы по id, заданным в HTML
const audio = document.getElementById('bg-audio');
const audioBtn = document.getElementById('audio-toggle');

// Проверяем, что оба элемента существуют (защита от ошибок)
if (audio && audioBtn) {
  // По клику на кнопку переключаем состояние
  audioBtn.addEventListener('click', function () {
    if (audio.paused) {
      // Если на паузе — запускаем воспроизведение с текущего места (currentTime не сбрасывается)
      audio.play();
      // Меняем текст кнопки на «Пауза»
      audioBtn.textContent = '⏸ Пауза';
    } else {
      // Если играет — ставим на паузу (currentTime сохраняется)
      audio.pause();
      // Меняем текст кнопки обратно
      audioBtn.textContent = '▶ Воспроизвести';
    }
  });

  // Если трек доиграл до конца — возвращаем кнопку в исходное состояние
  audio.addEventListener('ended', function () {
    audioBtn.textContent = '▶ Воспроизвести';
  });
}
