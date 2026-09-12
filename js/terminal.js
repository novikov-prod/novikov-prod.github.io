/**
 * Developer CLI Terminal Engine
 * Clean, official, factual
 */

class InteractiveTerminal {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    if (!this.container) return;

    this.output = this.container.querySelector('.terminal-body');
    this.input = this.container.querySelector('.terminal-input');
    this.history = [];
    this.historyIndex = -1;

    this.commands = {
      help: () => `
<span class="cmd-cyan">ДОСТУПНЫЕ КОМАНДЫ:</span>
  <span class="cmd-green">projects</span>   — Список коммерческих и прикладных проектов
  <span class="cmd-green">skills</span>     — Основной технологический стек (Python, JS, TS, etc)
  <span class="cmd-green">cad</span>        — Описание алгоритмического сервиса раскроя
  <span class="cmd-green">contact</span>    — Контакты (Telegram, Email, GitHub)
  <span class="cmd-green">clear</span>      — Очистить экран консоли
`,
      skills: () => `
<span class="cmd-cyan">ТЕХНОЛОГИЧЕСКИЙ СТЕК:</span>
  • <span class="cmd-yellow">Бэкенд:</span>          Python (FastAPI, Django), Go (базовые микросервисы / утилиты)
  • <span class="cmd-yellow">Фронтенд:</span>        JavaScript, TypeScript, React, Vue.js, Canvas 2D API, GSAP
  • <span class="cmd-yellow">Системные модули:</span> Rust, WebAssembly (WASM), алгоритмическая 2D-геометрия
  • <span class="cmd-yellow">Базы данных:</span>     PostgreSQL, SQLite, Redis
  • <span class="cmd-yellow">Инфраструктура:</span>  Docker, Git, Linux, Nginx
`,
      projects: () => `
<span class="cmd-cyan">РЕАЛЬНЫЕ ПРОЕКТЫ:</span>
[01] <span class="cmd-green">Сервис 2D-раскроя металла (Nesting)</span>    — Rust/WASM + Python/FastAPI + Canvas
[02] <span class="cmd-green">Производственный сайт и калькулятор</span>      — В боевом продакшене, приносит заказы
[03] <span class="cmd-green">Telegram Mini App на TON</span>                 — React, @tonconnect/ui, Bun.js, Python, PostgreSQL
[04] <span class="cmd-green">Сервер лицензирования оборудования</span>     — FastAPI, привязка к CPU/BIOS, защита ключей
`,
      cad: () => `
<span class="cmd-cyan">ПРОЕКТ: СЕРВИС 2D-РАСКРОЯ МЕТАЛЛА</span>
----------------------------------------------------------------------
• Плотная компоновка деталей стык-в-стык (алгоритм No-Fit Polygon)
• Гнездование мелких деталей в вырезы более крупных
• Сохранение целого прямоугольного делового остатка для склада
• Вычисления прямо в браузере: модуль на Rust, скомпилированный в WebAssembly
• Сервер лицензирования и выдачи ключей на Python / FastAPI
`,
      contact: () => `
<span class="cmd-cyan">КОНТАКТЫ ДЛЯ СВЯЗИ:</span>
  • Telegram: <a href="https://t.me/" target="_blank" class="cmd-link">@novikov_dev</a>
  • Email:    <a href="mailto:novikov.kirill.dev@gmail.com" class="cmd-link">novikov.kirill.dev@gmail.com</a>
  • GitHub:   <a href="https://github.com/" target="_blank" class="cmd-link">github.com/kirill-novikov</a>
`,
      clear: () => {
        this.output.innerHTML = '';
        return null;
      }
    };

    this.bindEvents();
    this.printInitialMessage();
  }

  printInitialMessage() {
    this.appendOutput(`
<div style="color: var(--text-dim); margin-bottom: 6px;">
  Введите <span class="cmd-cyan">help</span> для списка доступных команд.
</div>
    `);
  }

  bindEvents() {
    if (!this.input) return;

    this.input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const cmd = this.input.value.trim().toLowerCase();
        this.executeCommand(cmd);
        if (cmd) {
          this.history.push(cmd);
          this.historyIndex = this.history.length;
        }
        this.input.value = '';
      } else if (e.key === 'ArrowUp') {
        if (this.history.length > 0 && this.historyIndex > 0) {
          this.historyIndex--;
          this.input.value = this.history[this.historyIndex];
        }
      } else if (e.key === 'ArrowDown') {
        if (this.historyIndex < this.history.length - 1) {
          this.historyIndex++;
          this.input.value = this.history[this.historyIndex];
        } else {
          this.historyIndex = this.history.length;
          this.input.value = '';
        }
      }
    });

    this.container.addEventListener('click', (e) => {
      const chip = e.target.closest('.tchip');
      if (chip) {
        const cmd = chip.dataset.cmd;
        if (cmd) {
          this.input.value = cmd;
          this.executeCommand(cmd);
          this.history.push(cmd);
          this.historyIndex = this.history.length;
          this.input.value = '';
        }
      }
    });
  }

  executeCommand(cmd) {
    if (!cmd) return;

    this.appendOutput(`
<div style="margin-top: 6px;">
  <span class="cmd-cyan">visitor@novikov-dev:~$</span> <span>${this.escapeHtml(cmd)}</span>
</div>
    `);

    if (this.commands[cmd]) {
      const res = this.commands[cmd]();
      if (res !== null) {
        this.appendOutput(`<div>${res}</div>`);
      }
    } else {
      this.appendOutput(`
<div class="cmd-red">
  Команда не найдена: "${this.escapeHtml(cmd)}". Введите <span class="cmd-cyan">help</span>.
</div>
      `);
    }

    this.output.scrollTop = this.output.scrollHeight;
  }

  appendOutput(html) {
    const div = document.createElement('div');
    div.innerHTML = html;
    this.output.appendChild(div);
  }

  escapeHtml(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
}

window.InteractiveTerminal = InteractiveTerminal;
