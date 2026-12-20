// Calculate locally. Do not transmit entered values or save them in the URL.
(() => {
  const box = document.getElementById("dx-calc");
  if (!box) return;
  const inputs = [...box.querySelectorAll("input")];
  const result = box.querySelector("output");
  function render() {
    const [count, before, after, upkeep] = inputs.map(el => el.valueAsNumber);
    const delta = Math.round(count * (before - after) - upkeep);
    if (inputs.some(el => !el.validity.valid || !Number.isFinite(el.valueAsNumber)) ||
        !Number.isSafeInteger(delta) || !Number.isSafeInteger(count)) {
      result.textContent = "各欄に0以上の数値を入れてください。件数は整数で入力します。";
      return;
    }
    const minutes = Math.abs(delta);
    const h = Math.floor(minutes / 60), m = minutes % 60;
    const time = (h ? h.toLocaleString("ja-JP") + "時間" : "") + (m ? m + "分" : "");
    result.textContent = delta === 0 ? "月の作業時間はほぼ同じです" :
      "月に約" + time + (delta > 0 ? "の短縮" : "の増加");
  }
  box.addEventListener("input", render);
  render();
  box.hidden = false;
})();
