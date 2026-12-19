// Standalone, local-only workshops for the ShimaneAI future journey.
(() => {
  'use strict';
  const icons = {
    x: 'M6 6l12 12M18 6 6 18', left: 'M20 12H4m7 7-7-7 7-7',
    up: 'M12 20V4M5 11l7-7 7 7', down: 'M12 4v16m-7-7 7 7 7-7',
    right: 'M4 12h16m-7-7 7 7-7 7', plus: 'M5 12h14M12 5v14',
    check: 'm4 12 5 5L20 6', undo: 'M8 4 3 9l5 5M3 9h11a6 6 0 0 1 0 12h-2',
    play: 'M6 4v16l13-8Z', stop: 'M5 5h14v14H5Z',
    save: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
    copy: 'M9 9h11v12H9ZM5 16H3V3h11v2',
    reset: 'M3 5v6h6M3 11a9 9 0 1 1 2 7'
  };
  const icon = key => `<svg class="sfl-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[key]}"/></svg>`;
  const header = [
    ['5年後', '松江・宍道湖', 'AIに水鳥を教えよう', '首の長さが7、くちばしの長さが5のハクチョウ。どのお手本を足すと、AIは正しく答える？'],
    ['10年後', '邑南町・棚田', '棚田のロボットを動かそう', '矢印1つで1マス進むよ。田んぼに入らず、土の道を通って旗まで行こう。'],
    ['20年後', '隠岐・海', '20年後の自分に手紙を書こう', '未来の島根で、どんな毎日を過ごしたい？　場所とアイデアを選んで、自分の言葉を添えてみよう。']
  ];
  let dialog;
  window.openLab = function (id) {
    const number = Number(id);
    if (![1, 2, 3].includes(number) || dialog?.open) return;
    const [time, place, title, lead] = header[number - 1];
    const modal = document.createElement('dialog');
    dialog = modal;
    modal.className = 'sf-lab';
    modal.dataset.lab = number;
    modal.setAttribute('aria-labelledby', 'sfl-title');
    modal.setAttribute('aria-describedby', 'sfl-lead');
    modal.innerHTML = `<div class="sfl-page">
      <div class="sfl-heading">
        <span class="sfl-number">LAB 0${number}</span><span>${time}　${place}</span>
        <button type="button" class="sfl-close" aria-label="体験を閉じる" autofocus>${icon('x')}</button>
      </div>
      <h2 id="sfl-title">${title}</h2>
      <p id="sfl-lead">${lead}</p>
      <div class="sfl-body"></div>
      <div class="after-lab">
        <p>${['宍道湖に来る鳥の変化を、みんなで記録してみたい？','近くの農家に、見回りで困っていることを聞いてみたい？','手紙に書いた夢を、仲間と一緒に試してみたい？'][number-1]}</p>
        <a href="#join">AIハッカソンの案内・ShimaneAIへの相談 →</a>
        ${number===3 ? '<small>手紙を残したいときは、移動する前に保存してね。</small>' : ''}
      </div>
    </div>`;
    const root = modal.querySelector('.sfl-body');
    [birds, route, letter][number - 1](root, modal);
    modal.querySelector('.after-lab a').onclick = event => {
      if(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      modal.close();
      document.querySelector('.join-shortcut').click();
    };
    modal.querySelector('.sfl-close').onclick = () => modal.close();
    modal.addEventListener('click', event => {
      if (event.target === modal) modal.close();
    });
    modal.addEventListener('keydown', event => event.stopPropagation());
    modal.addEventListener('close', () => modal.remove(), { once: true });
    document.body.append(modal);
    modal.showModal();
  };

  // 3-nearest-neighbours on synthetic observations. Each feature has the same scale.
  function birds(root) {
    const query = { neck: 7, beak: 5 };
    const data = [
      [6, 8, 1], [5, 5, 0], [4, 4, 0], [7, 10, 1], [3, 3, 0], [2, 4, 0],
      [9, 9, 1], [5, 6, 0], [6, 7, 1]
    ].map(([beak, neck, swan], i) => ({
      beak, neck, swan, active: i < 6,
      d2: (beak - query.beak) ** 2 + (neck - query.neck) ** 2
    }));
    const point = ({ beak, neck }) => [48 + beak * 24, 260 - neck * 24];
    const [qx, qy] = point(query);
    const marker = row => {
      const [x, y] = point(row);
      return row.swan
        ? `<path d="M${x} ${y - 9}l8 15h-16Z" fill="#09786f"/>`
        : `<circle cx="${x}" cy="${y}" r="6.5" fill="#183a5a"/>`;
    };
    root.innerHTML = `<div class="sfl-split">
      <div class="sfl-plot">
        <svg class="sfl-graph" viewBox="0 0 326 302" role="img" aria-label="水鳥の記録を表すグラフ。星は調べる鳥、点線は特徴が近い3羽。">
          <g fill="#416278" font-size="12" text-anchor="middle">
            ${Array.from({ length: 11 }, (_, i) => `
              <path d="M${48 + i * 24} 20v240M48 ${260 - i * 24}h240" fill="none" stroke="#cbdedf" stroke-width=".85"/>
              ${i % 2 ? '' : `<text x="${48 + i * 24}" y="276">${i}</text><text x="35" y="${264 - i * 24}">${i}</text>`}`).join('')}
            <text x="168" y="295" font-weight="600">くちばしの長さ</text>
            <text x="14" y="140" writing-mode="tb" font-weight="600">首の長さ</text>
          </g>
          <path d="M48 20v240h240" fill="none" stroke="#789daa"/>
          <g aria-hidden="true">
            <g transform="translate(48,27) scale(.82)" stroke-linejoin="round">
              <path fill="#bcdedd" d="M8 68q41-9 85 0-46 11-85 0"/>
              <path fill="white" stroke="#5e9ba1" stroke-width="1.6" d="M14 40q26 2 37 8c18 8 18-3 9-15C43 11 62-4 78 12l-2 7q-21-7-5 13C99 73 28 82 14 40Z"/>
              <path fill="#d8efee" d="M18 32q20 9 38 19l-17-2 13 8q-21 1-34-25"/>
              <path fill="#d28e23" d="M75 12l14 8-14-1"/><circle cx="71" cy="12" r="2" fill="#082746"/>
            </g>
            <g transform="translate(201,185) scale(.9)">
              <path fill="#bcdedd" d="M2 58q50-8 85 0-35 11-85 0"/>
              <path fill="#b38b64" d="M78 32Q72 58 38 58 2 55 21 24l15 3q13 11 42 5"/>
              <path fill="#0b6561" d="M14 23a14 14 0 1 1 25 0v7H19Z"/>
              <path stroke="white" stroke-width="3" d="M19 28l20 2"/>
              <path fill="#d69125" d="M2 25l15-6 1 7Z"/><circle cx="22" cy="16" r="2" fill="white"/>
              <path fill="#284864" d="M36 40q6-8 34 1-24 18-34-1"/><path stroke="white" d="M52 40l14 2" stroke-width="2"/>
            </g>
          </g>
          <g class="sfl-dots" stroke="white" stroke-width="1.5"></g>
          <path transform="translate(${qx} ${qy})" fill="#efac35" stroke="#845017" stroke-width="1.4" d="M0-11 3-4 11-3 5 2 7 10 0 6-7 10-5 2-11-3-3-4Z"/>
        </svg>
        <div class="sfl-legend"><span>調べる鳥</span><span>カモ</span><span>ハクチョウ</span></div>
      </div>
      <div class="sfl-observations">
        <div class="sfl-reading" role="status" aria-live="polite" aria-atomic="true">
          <p>AIの予想<strong></strong></p><p class="sfl-votes"></p>
        </div>
        <p class="sfl-control-title">足したいお手本を選ぼう</p>
        <div class="sfl-samples">
          ${data.slice(6).map(row => `<button type="button" aria-pressed="false">
            <b>${row.swan ? 'ハクチョウ' : 'カモ'}</b><span>首 ${row.neck}　くちばし ${row.beak}</span>${icon('plus')}
          </button>`).join('')}
        </div>
        <p class="sfl-explain" aria-live="polite"></p>
      </div>
    </div>
    <details class="sfl-more"><summary>AIはどうやって選んだの？</summary>
      <p>この実験では、グラフ上で星に近い3羽を探し、多数決で種類を決める「k近傍法」を使っているよ。距離は、首の長さの差とくちばしの長さの差をそれぞれ2乗し、足した数の平方根。数値は実験用に作ったもので、実際の鳥の寸法ではないよ。</p>
    </details>`;
    const samples = root.querySelectorAll('.sfl-samples button');
    function predict() {
      const training = data.filter(row => row.active);
      const near = training.slice().sort((a, b) => a.d2 - b.d2).slice(0, 3);
      const swans = near.reduce((total, row) => total + row.swan, 0);
      root.querySelector('.sfl-dots').innerHTML =
        near.map(row => `<path stroke="#966020" stroke-dasharray="4 3" d="M${qx} ${qy}L${point(row).join(' ')}"/>`).join('') +
        training.map(marker).join('');
      const correct = swans >= 2;
      root.querySelector('.sfl-reading strong').textContent = correct ? 'ハクチョウ' : 'カモ';
      root.querySelector('.sfl-votes').textContent = `近い3羽の内訳　カモ ${3 - swans}羽 ・ ハクチョウ ${swans}羽`;
      root.querySelector('.sfl-explain').textContent = correct
        ? '正解！　似たハクチョウが2羽になったね。今のお手本を外すとどうなる？'
        : data[6].active ? '遠いハクチョウを足しても、星に近い3羽は変わらないね。もっと似た鳥はどれ？'
        : 'AIは星に近い3羽の多数決で答えるよ。点線の先にいるのは、どんな鳥かな？';
    }
    samples.forEach((button, index) => {
      button.onclick = () => {
        const row = data[index + 6];
        row.active = !row.active;
        button.setAttribute('aria-pressed', String(row.active));
        button.querySelector('svg').outerHTML = icon(row.active ? 'check' : 'plus');
        predict();
      };
    });
    predict();
  }

  // A deterministic simulator. The same command sequence always visits the same cells.
  function route(root, modal) {
    const maps = [
      ['.#..#', '.#.##', '.###.', '##.#.'],
      ['.##.#', '##..#', '#.###', '###..']
    ];
    const directions = [
      ['left', '左', -1, 0], ['up', '上', 0, -1], ['down', '下', 0, 1], ['right', '右', 1, 0]
    ];
    const commands = [];
    let map = 0, x = 0, y = 3, running = false, timer;
    const limit = 12;
    root.innerHTML = `<div class="sfl-split">
      <div class="sfl-terrain">
        <svg viewBox="0 0 320 260" role="img" class="sfl-map">
          <defs>
            <g id="sfl-rice">
              <path d="M-8-5Q0-4 0 5Q2-6 8-5Q4-4 0 8Z" fill="#458470"/>
              <path d="M0 7Q-4-1 1-10Q3-3 0 7" fill="#799741"/>
              <path d="M-6 7q5 2 12 0" fill="none" stroke="#67af9d" stroke-width="1.2"/>
            </g>
            <pattern id="sfl-paddy" width="60" height="60" patternUnits="userSpaceOnUse">
              <rect width="60" height="60" fill="#a5d6ba"/>
              ${[15,45].flatMap(cx => [15,45].map(cy => `<use href="#sfl-rice" x="${cx}" y="${cy}"/>`)).join('')}
            </pattern>
          </defs>
          <g transform="translate(10 10)">
            <g class="sfl-cells"></g>
            <g transform="translate(259 9)">
              <ellipse cx="11" cy="43" rx="17" ry="4" fill="#ae825b" opacity=".4"/>
              <path d="M0 44V1" stroke="#492f23" stroke-width="4" stroke-linecap="round"/>
              <path d="M1 1Q11-5 29 3L23 13L28 23Q12 17 1 21" fill="#cf5134"/>
            </g>
            <path class="sfl-trail" fill="none" stroke="#1d726e" stroke-width="4" stroke-linecap="round" stroke-dasharray="3 9"/>
            <g class="sfl-robot">
              <ellipse cx="30" cy="51" rx="23" ry="5" fill="#473821" opacity=".22"/>
              <g fill="#173e54">
                <rect x="10" y="34" width="10" height="17" rx="4"/><rect x="40" y="34" width="10" height="17" rx="4"/>
                <rect x="24" y="37" width="12" height="11"/><rect x="28" y="7" width="4" height="11"/>
                <circle cx="30" cy="7" r="4" fill="#ec842c"/>
                <rect x="8" y="13" width="44" height="28" rx="12" fill="#fff" stroke="#173e54" stroke-width="2"/>
                <rect x="13" y="18" width="34" height="17" rx="8"/>
                <path stroke="#6fe8d7" stroke-linecap="round" stroke-width="4" d="M23 25v3M37 25v3"/>
              </g>
            </g>
          </g>
        </svg>
        <p class="sfl-status" role="status" aria-live="polite"></p>
      </div>
      <div class="sfl-program">
        <div class="sfl-row"><b>道順</b><span class="sfl-count"></span>
          <button type="button" class="sfl-text sfl-back">${icon('undo')}1つ戻す</button>
          <button type="button" class="sfl-text sfl-clear">全消去</button>
        </div>
        <div class="sfl-sequence" aria-label="押すとその命令を削除"></div>
        <div class="sfl-arrows">
          ${directions.map(([key, label]) => `<button type="button" aria-label="${label}へ進む">${icon(key)}${label}</button>`).join('')}
        </div>
        <button type="button" class="sfl-solid sfl-run"></button>
        <button type="button" class="sfl-next-map" hidden>${icon('reset')}別の道に挑戦する</button>
      </div>
    </div>
    <p class="sfl-note">これは指示どおりに動くシミュレーション。もし道に石があったら、ロボットに何を見つけて、どう動いてほしい？</p>`;
    const el = name => root.querySelector('.sfl-' + name);
    const arrows = root.querySelectorAll('.sfl-arrows button');
    const run = el('run'), next = el('next-map'), status = el('status'), sequence = el('sequence');
    function drawMap() {
      const rows = maps[map];
      el('cells').innerHTML = rows.flatMap((line, j) => [...line].map((cell, i) => `
        <rect x="${60*i}" y="${60*j}" width="60" height="60" fill="${cell === '#' ? '#f5da9e' : 'url(#sfl-paddy)'}" stroke="${cell === '#' ? '#d7b67b' : '#79b499'}" stroke-width="1"/>
      `)).join('');
      el('map').setAttribute('aria-label', '道は上から順に、' + rows.map(line => [...line].map((cell, i) => cell === '#' ? i + 1 : '').filter(Boolean).join('、') + '列目').join('。') + '。左下のロボットを右上の旗へ。');
    }
    function position() {
      el('robot').style.transform = `translate(${60*x}px, ${60*y}px)`;
      el('trail').setAttribute('d', (x === 0 && y === 3 ? 'M30 210' : el('trail').getAttribute('d') + ` L${60*x + 30} ${60*y + 30}`));
    }
    function controls() {
      const focused = document.activeElement;
      el('count').textContent = `${commands.length} / ${limit}`;
      el('back').disabled = el('clear').disabled = running || !commands.length;
      arrows.forEach(button => button.disabled = running || commands.length === limit);
      sequence.querySelectorAll('button').forEach(button => button.disabled = running);
      run.disabled = !commands.length;
      run.innerHTML = running ? icon('stop') + '止める' : icon('play') + '動かしてみる';
      // Clearing the last command disables Undo. Keep the arrow keys in the dialog.
      if (modal.open && focused?.disabled) {
        (run.disabled ? arrows[0] : run).focus({ preventScroll: true });
      }
    }
    function reset() {
      x = 0; y = 3;
      position();
      next.hidden = true;
      sequence.innerHTML = Array.from({length: limit}, (_, i) => {
        const dir = directions[commands[i]];
        return dir ? `<button type="button" aria-label="${i+1}歩目の「${dir[1]}」を削除">${icon(dir[0])}</button>` : '<span></span>';
      }).join('');
      controls();
      status.textContent = commands.length ? '道順の矢印を押すと、その1歩を消せるよ。' : 'スタートは左下、旗は右上だよ。';
    }
    function add(i) {
      if (running || commands.length >= limit) return;
      commands.push(i);
      reset();
    }
    function stop(message) {
      clearTimeout(timer);
      running = false;
      controls();
      status.textContent = message;
    }
    function step(i) {
      if (!running || !modal.open) return;
      const [ , label, dx, dy] = directions[commands[i]];
      const cell = maps[map][y + dy]?.[x + dx];
      const button = sequence.children[i];
      if (i > 0) sequence.children[i - 1].className = 'sfl-done';
      if (cell !== '#') {
        button.className = 'sfl-error';
        stop(`${i + 1}歩目の「${label}」は${cell ? '田んぼ' : '地図の外'}だよ。赤い矢印を直してみよう。`);
        return;
      }
      button.className = 'sfl-current';
      x += dx; y += dy;
      position();
      status.textContent = `${i + 1}歩目　${label}に進んだよ。`;
      if (x === 4 && y === 0) {
        button.className = 'sfl-done';
        stop(`成功！　${i + 1}歩で旗に到着。ここで停止したよ。`);
        next.hidden = false;
      } else if (i + 1 === commands.length) {
        stop('ここまで来たよ。道順に続きを足してみよう。');
      } else {
        timer = setTimeout(() => step(i + 1), 460);
      }
    }
    sequence.onclick = event => {
      const button = event.target.closest('button');
      if (button && !running) {
        const i = Array.from(sequence.children).indexOf(button);
        commands.splice(i, 1);
        reset();
        (sequence.querySelectorAll('button')[Math.min(i, commands.length - 1)] || arrows[0]).focus({ preventScroll: true });
      }
    };
    arrows.forEach((button, i) => button.onclick = () => add(i));
    modal.addEventListener('keydown', event => {
      if (event.altKey || event.metaKey || event.ctrlKey) return;
      const i = ['ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowRight'].indexOf(event.key);
      if (i >= 0) { event.preventDefault(); add(i); }
    });
    el('back').onclick = () => { commands.pop(); reset(); };
    el('clear').onclick = () => { commands.length = 0; reset(); };
    run.onclick = () => {
      if (running) { stop('停止したよ。次はスタートから動くよ。'); return; }
      running = true;
      reset();
      status.textContent = 'スタート！';
      timer = setTimeout(() => step(0), 360);
    };
    next.onclick = () => {
      map = 1 - map;
      commands.length = 0;
      drawMap();
      reset();
      arrows[0].focus();
    };
    modal.addEventListener('close', () => clearTimeout(timer), { once: true });
    drawMap();
    reset();
  }

  function letter(root) {
    const places = ['隠岐の島々', '松江の湖畔', '出雲のまち', '邑南町の棚田', '石見の海辺', '奥出雲の山里', '自分のまち'];
    const ideas = [
      ['AIで昔話を映画にする', '身近な人に、子どもの頃に聞いた物語を一つ教えてもらう'],
      ['ロボットと自然を見守る', '身近な生き物を一つ選んで、観察したい変化を三つ書く'],
      ['AI通訳で世界と授業をつなぐ', '遠くの学校の人に聞きたいことを三つ考える'],
      ['ロボットで買い物を手伝う', '身近な人に、買い物で一番大変なことを聞いてみる']
    ];
    const values = ['季節ごとの風景', '地元のお祭り', '家族と過ごす時間', '友だちと遊べる場所', 'この土地の言葉'];
    const select = (label, options) => `<label>${label}<select>${options.map(option => `<option>${option}</option>`).join('')}</select></label>`;
    root.innerHTML = `<div class="sfl-split sfl-letter-layout">
      <div class="sfl-form">
        ${select('舞台にしたい場所', places)}
        ${select('やってみたいこと', ideas.map(idea => idea[0]))}
        ${select('ずっと残したいもの', values)}
        <label>未来の自分にひとこと（任意）<textarea rows="2" maxlength="80" autocomplete="off" spellcheck="false" placeholder="例　今も海を見に行ってる？"></textarea></label>
        <small>名前や連絡先は書かないでね。入力した言葉は外に送られないよ。</small>
      </div>
      <div class="sfl-preview">
        <div class="sfl-postcard">
          <svg viewBox="0 0 130 88" class="sfl-stamp" aria-hidden="true">
            <path d="M50 4h76v80H50Z" fill="#f5f9f7" stroke="#7eafac" stroke-width="2" stroke-dasharray="3 3"/>
            <path d="M55 9h66v70H55Z" fill="#c2e4e0"/>
            <circle cx="98" cy="29" r="13" fill="#f5b654"/>
            <path d="M55 41c16-3 19-17 29-11s14 20 37 5v22H55Z" fill="#66a296"/>
            <path d="M55 42q8-10 15-10t19 12l15 4 17-5v16H55Z" fill="#286b71"/>
            <path fill="#65b1ba" d="M55 50h66v29H55Z"/>
            <path stroke="white" fill="none" d="M60 55h25m8 2h22m-37 4h18m-31 5h30m6 5h16M74 17q4-2 6 3 1-5 7-6"/>
            <path fill="#173e54" d="M55 66q20-3 24 6c13 0 11-5 22-6l4-5 5 1 11-7v24H55Z"/>
            <g fill="none" stroke="#315f7a" opacity=".75" stroke-width="1.25">
              <circle cx="38" cy="49" r="21"/><circle cx="38" cy="49" r="17"/>
              <path d="M2 40q12-7 26 0t26 0 26 0M2 47q12-7 26 0t26 0 26 0M2 54q12-7 26 0t26 0 26 0"/>
            </g>
          </svg>
          <h3>20年後の自分へ</h3>
          <p class="sfl-message"></p>
        </div>
        <div class="sfl-actions">
          <button type="button" class="sfl-copy">${icon('copy')}コピー</button>
          <button type="button" class="sfl-solid sfl-save">${icon('save')}手紙を保存</button>
        </div>
        <p class="sfl-result" role="status" aria-live="polite">選んだ言葉をつないで、手紙ができるよ。</p>
      </div>
    </div>`;
    const [place, idea, value] = root.querySelectorAll('select');
    const input = root.querySelector('textarea');
    const message = root.querySelector('.sfl-message');
    const result = root.querySelector('.sfl-result');
    const asText = () => '20年後の自分へ\n\n' + message.textContent;
    function compose() {
      const [dream, first] = ideas[idea.selectedIndex];
      const note = input.value.trim();
      message.textContent = `${place.value}で、${value.value}は今も大切にされているかな？\n\n今の私の夢は、${dream}こと。\n\n最初の一歩として、今週、${first}よ。${note ? '\n\n' + note : ''}`;
      result.textContent = '選んだ言葉をつないで、手紙ができるよ。';
    }
    root.addEventListener('input', compose);
    root.querySelector('.sfl-save').onclick = () => {
      const a = document.createElement('a');
      const blob = new Blob(['\ufeff', asText()], {type: 'text/plain;charset=utf-8'});
      a.href = URL.createObjectURL(blob);
      a.download = '20年後の自分への手紙.txt';
      root.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
      result.textContent = 'テキストファイルの保存を開始したよ。';
    };
    root.querySelector('.sfl-copy').onclick = async () => {
      try {
        await navigator.clipboard.writeText(asText());
        result.textContent = '手紙をコピーしたよ。';
      } catch {
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(root.querySelector('.sfl-postcard'));
        selection.removeAllRanges();
        selection.addRange(range);
        result.textContent = '選んだ文章を長押し、またはキーボードでコピーしてね。';
      }
    };
    compose();
  }
})();
