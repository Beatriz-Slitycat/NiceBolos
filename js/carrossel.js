let atual = 0;
const slides = document.querySelectorAll('.slide');
const dots = document.querySelectorAll('.dot');

function irPara(n) {
    atual = (n + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle('active', i === atual));
    dots.forEach((d, i) => d.classList.toggle('active', i === atual));
}

const mudar = (dir) => irPara(atual + dir);
setInterval(() => mudar(1), 3000);