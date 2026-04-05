import { databases, storage, DB_ID, BUCKET_ID } from "./appwrite.js";
import { Query, ID } from "https://cdn.jsdelivr.net/npm/appwrite@16.0.2/dist/esm/sdk.js";

let categorias = [];
let config = {};
let editandoId = null;
let editandoCatId = null;

function toast(msg) {
  const t = document.createElement('div');
  t.className = 'toast'; t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 3000);
}

function popularCats() {
  const sel = document.getElementById('prodCat');
  sel.innerHTML = '';
  categorias.forEach(cat => {
    const opt = document.createElement('option');
    opt.value = cat.$id; opt.textContent = cat.nome;
    sel.appendChild(opt);
  });
}

function renderLista(produtos) {
  const lista = document.getElementById('listaProdutos');
  lista.innerHTML = '';
  if (!produtos.length) {
    lista.innerHTML = '<p style="color:#666;text-align:center;padding:20px">Nenhum produto ainda.</p>';
    return;
  }
  produtos.forEach(prod => {
    const cat = categorias.find(c => c.$id === prod.categoriaId);
    const item = document.createElement('div');
    item.className = 'prod-item';

    const thumb = document.createElement('div');
    thumb.className = 'prod-thumb';
    if (prod.foto) {
      const img = document.createElement('img');
      img.src = prod.foto; img.alt = prod.nome;
      img.onerror = () => { thumb.textContent = '🍽️'; };
      thumb.appendChild(img);
    } else {
      thumb.textContent = prod.categoriaId === 'acai' ? '🍇' : prod.categoriaId === 'bebidas' ? '🥤' : '🍱';
    }
    item.appendChild(thumb);

    const info = document.createElement('div');
    info.className = 'prod-info';
    info.innerHTML = `<strong>${prod.nome} <span class="cat-label">${cat?.nome || ''}</span></strong>
      <span>${(prod.descricao || '').substring(0, 60)}...</span>`;

    const preco = document.createElement('div');
    preco.className = 'prod-preco';
    preco.textContent = 'R$ ' + Number(prod.preco).toFixed(2).replace('.', ',');

    const actions = document.createElement('div');
    actions.className = 'prod-actions';
    const btnEdit = document.createElement('button');
    btnEdit.className = 'btn-edit'; btnEdit.textContent = '✏️ Editar';
    btnEdit.onclick = () => abrirForm(prod);
    const btnDel = document.createElement('button');
    btnDel.className = 'btn-del'; btnDel.textContent = '🗑️ Excluir';
    btnDel.onclick = () => excluir(prod.$id);

    actions.appendChild(btnEdit); actions.appendChild(btnDel);
    item.appendChild(info); item.appendChild(preco); item.appendChild(actions);
    lista.appendChild(item);
  });
}

function abrirForm(prod = null) {
  editandoId = prod ? prod.$id : null;
  editandoCatId = prod ? prod.categoriaId : null;
  document.getElementById('formPanel').style.display = 'block';
  document.getElementById('formTitulo').textContent = prod ? 'Editar Produto' : 'Novo Produto';
  document.getElementById('prodNome').value = prod?.nome || '';
  document.getElementById('prodDesc').value = prod?.descricao || '';
  document.getElementById('prodPreco').value = prod?.preco || '';
  document.getElementById('prodFoto').value = prod?.foto || '';
  document.getElementById('prodDestaque').checked = prod?.destaque || false;
  document.getElementById('prodFotoFile').value = '';
  if (prod?.categoriaId) document.getElementById('prodCat').value = prod.categoriaId;
  document.getElementById('formPanel').scrollIntoView({ behavior: 'smooth' });
}

function fecharForm() {
  document.getElementById('formPanel').style.display = 'none';
  document.getElementById('formProduto').reset();
  editandoId = null; editandoCatId = null;
}

async function excluir(id) {
  if (!confirm('Excluir este produto?')) return;
  await databases.deleteDocument(DB_ID, 'produtos', id);
  toast('🗑️ Excluído!');
  await carregarDados();
}

document.getElementById('btnNovo').onclick = () => abrirForm();
document.getElementById('btnCancelar').onclick = fecharForm;

document.getElementById('formProduto').onsubmit = async (e) => {
  e.preventDefault();
  const btn = e.target.querySelector('[type=submit]');
  btn.textContent = 'Salvando...'; btn.disabled = true;

  let fotoUrl = document.getElementById('prodFoto').value.trim() || null;
  const fileInput = document.getElementById('prodFotoFile');

  if (fileInput.files[0]) {
    const file = fileInput.files[0];
    const uploaded = await storage.createFile(BUCKET_ID, ID.unique(), file);
    fotoUrl = `https://fra.cloud.appwrite.io/v1/storage/buckets/${BUCKET_ID}/files/${uploaded.$id}/view?project=helo`;
  }

  const data = {
    nome: document.getElementById('prodNome').value.trim(),
    descricao: document.getElementById('prodDesc').value.trim(),
    preco: parseFloat(document.getElementById('prodPreco').value),
    foto: fotoUrl,
    destaque: document.getElementById('prodDestaque').checked,
    categoriaId: document.getElementById('prodCat').value,
    ordem: Date.now()
  };

  if (editandoId) {
    await databases.updateDocument(DB_ID, 'produtos', editandoId, data);
  } else {
    await databases.createDocument(DB_ID, 'produtos', ID.unique(), data);
  }

  toast('✅ Salvo!');
  await carregarDados();
  fecharForm();
  btn.textContent = 'Salvar'; btn.disabled = false;
};

document.getElementById('btnSalvarConfig').onclick = async () => {
  const data = {
    nome_loja: document.getElementById('cfgNome').value.trim(),
    whatsapp: document.getElementById('cfgWhats').value.trim()
  };
  if (config.$id) {
    await databases.updateDocument(DB_ID, 'config', config.$id, data);
  } else {
    await databases.createDocument(DB_ID, 'config', 'loja', data);
  }
  toast('✅ Configurações salvas!');
};

async function carregarDados() {
  const [catsRes, prodsRes, configRes] = await Promise.all([
    databases.listDocuments(DB_ID, 'categorias', [Query.orderAsc('ordem')]),
    databases.listDocuments(DB_ID, 'produtos', [Query.orderAsc('ordem')]),
    databases.listDocuments(DB_ID, 'config')
  ]);
  categorias = catsRes.documents;
  config = configRes.documents[0] || {};
  document.getElementById('cfgNome').value = config.nome_loja || '';
  document.getElementById('cfgWhats').value = config.whatsapp || '';
  popularCats();
  renderLista(prodsRes.documents);
}

carregarDados();
