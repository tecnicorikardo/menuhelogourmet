import { databases, storage, DB_ID, BUCKET_ID } from "./appwrite.js";
import { Query } from "https://cdn.jsdelivr.net/npm/appwrite@16.0.2/dist/esm/sdk.js";

function criarParticulas() {
  const container = document.getElementById('particles');
  const cores = ['#f0c040', '#e85d04', '#9b2226', '#ffffff'];
  for (let i = 0; i < 25; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const size = Math.random() * 6 + 2;
    p.style.cssText = `width:${size}px;height:${size}px;left:${Math.random()*100}%;background:${cores[Math.floor(Math.random()*cores.length)]};animation-duration:${Math.random()*15+10}s;animation-delay:${Math.random()*10}s;`;
    container.appendChild(p);
  }
}

function formatPreco(v) {
  return 'R$ ' + Number(v).toFixed(2).replace('.', ',');
}

function abrirModal(produto, whatsapp) {
  const overlay = document.getElementById('modalOverlay');
  const img = document.getElementById('modalImg');
  img.src = produto.foto || '';
  img.style.display = produto.foto ? 'block' : 'none';
  document.getElementById('modalNome').textContent = produto.nome;
  document.getElementById('modalDesc').textContent = produto.descricao;
  document.getElementById('modalPreco').textContent = formatPreco(produto.preco);
  const msg = encodeURIComponent(`Olá! Quero pedir: *${produto.nome}* - ${formatPreco(produto.preco)}`);
  document.getElementById('modalWhats').href = `https://wa.me/${whatsapp}?text=${msg}`;
  overlay.classList.add('open');
}

function fecharModal() {
  document.getElementById('modalOverlay').classList.remove('open');
}

function renderMenu(categorias, whatsapp) {
  const menu = document.getElementById('menu');
  const catNav = document.getElementById('catNav');
  menu.innerHTML = '';
  catNav.innerHTML = '';

  categorias.forEach((cat, idx) => {
    const btn = document.createElement('button');
    btn.className = 'cat-btn' + (idx === 0 ? ' active' : '');
    btn.textContent = cat.nome;
    btn.onclick = () => {
      document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('cat-' + cat.$id).scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    catNav.appendChild(btn);

    const section = document.createElement('section');
    section.className = 'categoria';
    section.id = 'cat-' + cat.$id;
    section.style.animationDelay = (idx * 0.15) + 's';

    const titulo = document.createElement('h2');
    titulo.className = 'categoria-titulo';
    titulo.textContent = cat.nome;
    section.appendChild(titulo);

    if (!cat.produtos || cat.produtos.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-cat';
      empty.textContent = '🚧 Em breve novidades aqui!';
      section.appendChild(empty);
    } else {
      const grid = document.createElement('div');
      grid.className = 'produtos-grid';

      cat.produtos.forEach((prod, pi) => {
        const card = document.createElement('div');
        card.className = 'card';
        card.style.animationDelay = (idx * 0.15 + pi * 0.1) + 's';

        if (prod.destaque) {
          const badge = document.createElement('div');
          badge.className = 'card-badge';
          badge.textContent = '⭐ Destaque';
          card.appendChild(badge);
        }

        const imgWrap = document.createElement('div');
        imgWrap.className = 'card-img-wrap';
        if (prod.foto) {
          const img = document.createElement('img');
          img.src = prod.foto;
          img.alt = prod.nome;
          img.loading = 'lazy';
          imgWrap.appendChild(img);
        } else {
          const noImg = document.createElement('div');
          noImg.className = 'card-no-img';
          noImg.textContent = cat.$id === 'acai' ? '🍇' : cat.$id === 'bebidas' ? '🥤' : '🍱';
          imgWrap.appendChild(noImg);
        }
        card.appendChild(imgWrap);

        const body = document.createElement('div');
        body.className = 'card-body';
        body.innerHTML = `
          <div class="card-nome">${prod.nome}</div>
          <div class="card-desc">${prod.descricao || ''}</div>
          <div class="card-footer">
            <span class="card-preco">${formatPreco(prod.preco)}</span>
            <button class="card-btn">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
              Pedir
            </button>
          </div>`;
        card.appendChild(body);

        card.addEventListener('click', (e) => { if (!e.target.closest('.card-btn')) abrirModal(prod, whatsapp); });
        card.querySelector('.card-btn').addEventListener('click', (e) => {
          e.stopPropagation();
          const msg = encodeURIComponent(`Olá! Quero pedir: *${prod.nome}* - ${formatPreco(prod.preco)}`);
          window.open(`https://wa.me/${whatsapp}?text=${msg}`, '_blank');
        });
        grid.appendChild(card);
      });
      section.appendChild(grid);
    }
    menu.appendChild(section);
  });

  const sections = document.querySelectorAll('.categoria');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id.replace('cat-', '');
        document.querySelectorAll('.cat-btn').forEach((btn, i) => {
          btn.classList.toggle('active', categorias[i]?.$id === id);
        });
      }
    });
  }, { threshold: 0.3 });
  sections.forEach(s => observer.observe(s));
}

document.getElementById('modalClose').onclick = fecharModal;
document.getElementById('modalOverlay').onclick = (e) => { if (e.target === e.currentTarget) fecharModal(); };
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') fecharModal(); });

async function init() {
  criarParticulas();
  try {
    const [catsRes, prodsRes, configRes] = await Promise.all([
      databases.listDocuments(DB_ID, 'categorias', [Query.orderAsc('ordem')]),
      databases.listDocuments(DB_ID, 'produtos', [Query.orderAsc('ordem')]),
      databases.listDocuments(DB_ID, 'config')
    ]);

    const whatsapp = configRes.documents[0]?.whatsapp || '5521976528124';
    const categorias = catsRes.documents.map(cat => ({
      ...cat,
      produtos: prodsRes.documents.filter(p => p.categoriaId === cat.$id)
    }));

    renderMenu(categorias, whatsapp);
  } catch (err) {
    console.error('Erro ao carregar:', err);
    document.getElementById('menu').innerHTML = '<p style="color:#aaa;text-align:center;padding:40px">Erro ao carregar cardápio.</p>';
  }
}

init();
