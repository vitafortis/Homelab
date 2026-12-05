// Screenshots open full size in a dialog; clicking anywhere or Esc closes it.
const box = document.getElementById('lightbox');
const big = box.querySelector('img');
const cap = box.querySelector('p');
for (const shot of document.querySelectorAll('.shot')) {
	shot.addEventListener('click', () => {
		const img = shot.querySelector('img');
		big.src = shot.dataset.full || img.currentSrc || img.src;
		big.alt = img.alt;
		cap.textContent = img.alt;
		box.showModal();
	});
}
box.addEventListener('click', () => box.close());
