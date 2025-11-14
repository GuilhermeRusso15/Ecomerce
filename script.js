let todosProdutos = [];
let produtosExibidos = 10;
const produtosPorVez = 10;
let carrinho = [];

const container = document.getElementById("produto-card");
const btnCarregarMais = document.getElementById("btn-carregar-mais");

// Variáveis do Carrinho
const carrinhoModal = document.getElementById("carrinho-modal");
const carrinhoLista = document.getElementById("carrinho-lista");
const carrinhoTotalSpan = document.getElementById("carrinho-valor-total");
const cartIconContainer = document.querySelector(".cart-icon-container");
const closeBtnCarrinho = document.querySelector(".close-btn-carrinho");
const btnFinalizarCarrinho = document.getElementById("btn-finalizar-carrinho");

// Variáveis de Navegação e Mapa/Gráficos
const navIcons = document.querySelectorAll('.nav-icons .icon');
const btnLocalizar = document.getElementById('btn-localizar');
let map; 

// --- PRODUTOS GENÉRICOS ---
const produtosGenericos = [
    {
        id: 'g1', title: 'Cesta de Frutas Frescas', description: 'Uma seleção de frutas frescas e saborosas da estação, rica em vitaminas.', price: 19.99, rating: 4.8,
        thumbnail: 'https://images.unsplash.com/photo-1542838132-92c77d40236a?fit=crop&w=300&h=200'
    },
    {
        id: 'g2', title: 'Mix de Legumes Verdes', description: 'Inclui brócolis, couve, espinafre e outras folhas para uma dieta saudável.', price: 12.50, rating: 4.5,
        thumbnail: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?fit=crop&w=300&h=200'
    },
    {
        id: 'g3', title: 'Melancia Gigante', description: 'Melancia doce e suculenta, perfeita para os dias quentes.', price: 25.00, rating: 4.9,
        thumbnail: 'https://images.unsplash.com/photo-1589139268673-a44d21e8e509?fit=crop&w=300&h=200'
    },
    {
        id: 'g4', title: 'Batatas Orgânicas', description: 'Saco de batatas orgânicas selecionadas, ideais para assar ou fritar.', price: 8.90, rating: 4.2,
        thumbnail: 'https://images.unsplash.com/photo-1518977827825-c6523996502e?fit=crop&w=300&h=200'
    },
    {
        id: 'g5', title: 'Maçãs Vermelhas Doces', description: 'Maçãs Gala crocantes e naturalmente doces.', price: 6.90, rating: 4.7,
        thumbnail: 'https://images.unsplash.com/photo-1579613832135-ad6829d5b0c9?fit=crop&w=300&h=200'
    }
];

// --- FUNÇÕES DE NAVEGAÇÃO ENTRE PÁGINAS ---
function showPage(pageId) {
    document.querySelectorAll('.page-content').forEach(page => {
        page.classList.remove('active-page');
    });

    navIcons.forEach(icon => {
        icon.classList.remove('active-nav-icon');
    });

    const targetPage = document.getElementById(`pagina-${pageId}`);
    if (targetPage) {
        targetPage.classList.add('active-page');
    }

    const targetIcon = document.getElementById(`nav-${pageId}`);
    if (targetIcon) {
        targetIcon.classList.add('active-nav-icon');
    }

    if (pageId === 'mapa' && !map) {
        inicializarMapaLeaflet();
    }
    if (pageId === 'graficos') {
        renderizarGraficos();
    }
}

function anexarEventosNavegacao() {
    navIcons.forEach(icon => {
        icon.addEventListener('click', function() {
            const pageId = this.getAttribute('data-page');
            showPage(pageId);
        });
    });
}

// --- GEOLOCALIZAÇÃO E MAPA LEAFLET ---
function inicializarMapaLeaflet() {
    if (map) return; 

    const latPadrao = -23.55052;
    const lonPadrao = -46.63330;

    map = L.map('mapa-leaflet').setView([latPadrao, lonPadrao], 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    L.marker([latPadrao, lonPadrao]).addTo(map)
        .bindPopup('Localização Padrão').openPopup();
}

function obterLocalizacaoUsuario() {
    if (!navigator.geolocation) {
        alert('Seu navegador não suporta Geolocalização.');
        return;
    }

    btnLocalizar.disabled = true;
    btnLocalizar.textContent = 'Aguardando localização...';

    navigator.geolocation.getCurrentPosition(
        (position) => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;

            map.setView([lat, lon], 16);

            // Adiciona um novo marcador (simples)
            L.marker([lat, lon]).addTo(map)
                .bindPopup('Você está aqui!').openPopup();

            btnLocalizar.disabled = false;
            btnLocalizar.innerHTML = '<span class="material-symbols-outlined" style="vertical-align: middle;">my_location</span> Localizar Minha Posição';
        },
        (error) => {
            console.error("Erro na geolocalização:", error);
            alert(`Erro ao obter localização: ${error.message}`);
            btnLocalizar.disabled = false;
            btnLocalizar.innerHTML = '<span class="material-symbols-outlined" style="vertical-align: middle;">my_location</span> Localizar Minha Posição';
        }
    );
}

// --- GRÁFICOS ---
const dadosVendasProduto1 = [
    { mes: 'Jan', vendas: 120 },
    { mes: 'Fev', vendas: 150 },
    { mes: 'Mar', vendas: 90 },
    { mes: 'Abr', vendas: 180 },
    { mes: 'Mai', vendas: 210 },
    { mes: 'Jun', vendas: 160 }
];

const dadosVendasProduto2 = [
    { mes: 'Jan', vendas: 45 },
    { mes: 'Fev', vendas: 60 },
    { mes: 'Mar', vendas: 75 },
    { mes: 'Abr', vendas: 50 },
    { mes: 'Mai', vendas: 90 },
    { mes: 'Jun', vendas: 105 }
];

function renderizarGraficos() {
    Chart.getChart('grafico-produto-1')?.destroy();
    Chart.getChart('grafico-produto-2')?.destroy();

    const ctx1 = document.getElementById('grafico-produto-1').getContext('2d');
    new Chart(ctx1, {
        type: 'bar',
        data: {
            labels: dadosVendasProduto1.map(d => d.mes),
            datasets: [{
                label: 'Unidades Vendidas',
                data: dadosVendasProduto1.map(d => d.vendas),
                backgroundColor: 'rgba(75, 192, 192, 0.8)',
                borderColor: 'rgba(75, 192, 192, 1)',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Vendas (Unidades)'
                    }
                }
            }
        }
    });

    const ctx2 = document.getElementById('grafico-produto-2').getContext('2d');
    new Chart(ctx2, {
        type: 'line',
        data: {
            labels: dadosVendasProduto2.map(d => d.mes),
            datasets: [{
                label: 'Receita (R$)',
                data: dadosVendasProduto2.map(d => d.vendas * 25.00),
                backgroundColor: 'rgba(255, 99, 132, 0.4)',
                borderColor: 'rgba(255, 99, 132, 1)',
                borderWidth: 2,
                fill: true,
                tension: 0.3
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Receita (R$)'
                    }
                }
            }
        }
    });
}

// --- FUNÇÕES DE CARRINHO E PIX (Mantidas) ---

function atualizarContadorCarrinho() {
    const totalItens = carrinho.reduce((total, item) => total + item.quantidade, 0);
    document.getElementById('cart-count').textContent = totalItens;
}

function renderizarCarrinho() {
    carrinhoLista.innerHTML = '';
    let totalGeral = 0;

    if (carrinho.length === 0) {
        carrinhoLista.innerHTML = '<p>Seu carrinho está vazio.</p>';
        carrinhoTotalSpan.textContent = '0.00';
        btnFinalizarCarrinho.style.display = 'none';
        return;
    }

    btnFinalizarCarrinho.style.display = 'block';

    carrinho.forEach(item => {
        const precoUnitario = parseFloat(item.preco); 
        const subtotal = item.quantidade * precoUnitario;
        totalGeral += subtotal;

        const itemHtml = `
            <div class="carrinho-item">
                <span><span class="item-quantidade">${item.quantidade}x</span> ${item.nome}</span>
                <span class="item-preco">R$ ${subtotal.toFixed(2)}</span>
            </div>
        `;
        carrinhoLista.innerHTML += itemHtml;
    });

    carrinhoTotalSpan.textContent = totalGeral.toFixed(2);
}

function abrirModalCarrinho() {
    renderizarCarrinho();
    carrinhoModal.style.display = "block";
}

function fecharModalCarrinho() {
    carrinhoModal.style.display = "none";
}

function anexarEventosCarrinho() {
    const botoesCarrinho = document.querySelectorAll(".btn-carrinho");

    botoesCarrinho.forEach(button => {
        button.addEventListener('click', function() {
            const produtoId = this.getAttribute('data-id');
            const produtoNome = this.getAttribute('data-nome');
            const produtoPreco = parseFloat(this.getAttribute('data-preco'));

            const itemExistente = carrinho.find(item => item.id == produtoId);

            if (itemExistente) {
                itemExistente.quantidade++;
            } else {
                carrinho.push({
                    id: produtoId,
                    nome: produtoNome,
                    preco: produtoPreco, 
                    quantidade: 1
                });
            }

            atualizarContadorCarrinho();
        });
    });
}

function anexarEventosModalPix() {
    const modal = document.getElementById("compra-modal");
    const closeBtn = document.querySelector(".close-btn");
    const produtoNomeSpan = document.getElementById("modal-produto-nome");
    const produtoPrecoSpan = document.getElementById("modal-produto-preco");
    const qrcodeImg = document.getElementById("qrcode-img");

    // A função só afeta botões com a classe .btn-comprar que NÃO tenham o ID btn-localizar.
    const botoesComprar = document.querySelectorAll(".btn-comprar");

    botoesComprar.forEach(button => {
        if (button.id === "btn-finalizar-carrinho") return;

        button.addEventListener('click', function() {
            const nomeProduto = this.getAttribute('data-nome');
            const precoProduto = this.getAttribute('data-preco');

            produtoNomeSpan.textContent = nomeProduto;
            produtoPrecoSpan.textContent = precoProduto;

            const dadosPix = encodeURIComponent(
                `PIX E-commerce - Chave: 11999999999 | Valor: R$${precoProduto} | Produto: ${nomeProduto}`
            );

            const apiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${dadosPix}`;

            qrcodeImg.src = apiUrl;
            qrcodeImg.alt = `QR Code para a compra de ${nomeProduto}`;

            modal.style.display = "block";
        });
    });

    closeBtn.onclick = function() {
        modal.style.display = "none";
        qrcodeImg.src = '';
    }

    window.onclick = function(event) {
        if (event.target == modal) {
            modal.style.display = "none";
            qrcodeImg.src = '';
        }
    }
}

function anexarEventoFinalizarCarrinho() {
    btnFinalizarCarrinho.addEventListener('click', () => {
        if (carrinho.length === 0) return;

        const totalGeral = carrinho.reduce((acc, item) => acc + (parseFloat(item.preco) * item.quantidade), 0);
        const listaProdutos = carrinho.map(item => `${item.quantidade}x ${item.nome}`).join(', ');

        fecharModalCarrinho();

        const modal = document.getElementById("compra-modal");
        const produtoNomeSpan = document.getElementById("modal-produto-nome");
        const produtoPrecoSpan = document.getElementById("modal-produto-preco");
        const qrcodeImg = document.getElementById("qrcode-img");

        produtoNomeSpan.textContent = listaProdutos.length > 80 ? listaProdutos.substring(0, 77) + '...' : listaProdutos;
        produtoPrecoSpan.textContent = totalGeral.toFixed(2);

        const dadosPix = encodeURIComponent(
            `PIX E-commerce - Chave: 11999999999 | Valor: R$${totalGeral.toFixed(2)} | Pedido: ${listaProdutos.substring(0, 50)}...`
        );

        const apiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${dadosPix}`;

        qrcodeImg.src = apiUrl;
        qrcodeImg.alt = `QR Code para a compra total de R$ ${totalGeral.toFixed(2)}`;

        modal.style.display = "block";
    });
}

function renderizarProdutos(produtosApi) {
    let htmlContent = '';

    const todosOsProdutos = produtosApi.concat(produtosGenericos);
    const produtosParaExibir = Math.min(produtosExibidos, todosOsProdutos.length);

    for(let i = 0; i < produtosParaExibir; i++){
        const produto = todosOsProdutos[i];
        const precoFormatado = produto.price ? produto.price.toFixed(2) : 'N/A';
        const ratingFormatado = produto.rating ? produto.rating : 'N/A';

        htmlContent += `
            <div class="card">
                <img src="${produto.thumbnail}" alt="${produto.title}" loading="lazy">
                <h2>${produto.title}</h2>
                <p>${produto.description}</p>
                <div class="price">Preço: R$ ${precoFormatado}</div>
                <div class="rating">Ranking: ${ratingFormatado}</div>

                <button class="btn-carrinho"
                        data-id="${produto.id}"
                        data-nome="${produto.title}"
                        data-preco="${precoFormatado}">
                    Adicionar ao Carrinho
                </button>
                <button class="btn-comprar"
                        data-nome="${produto.title}"
                        data-preco="${precoFormatado}">
                    Comprar (Pix)
                </button>
            </div>`;
    }
    container.innerHTML = htmlContent;

    if (produtosExibidos >= todosOsProdutos.length) {
        btnCarregarMais.style.display = 'none';
    } else {
        btnCarregarMais.style.display = 'block';
    }

    anexarEventosModalPix();
    anexarEventosCarrinho();
}

function anexarEventosIconeCarrinho() {
    cartIconContainer.addEventListener('click', abrirModalCarrinho);
    closeBtnCarrinho.onclick = fecharModalCarrinho;
    window.addEventListener('click', function(event) {
        if (event.target == carrinhoModal) {
            fecharModalCarrinho();
        }
    });
}


/** bloco principal **/
fetch("https://dummyjson.com/products?limit=100")
    .then(res => {
        if (!res.ok) {
            throw new Error(`Erro de rede: ${res.status}`);
        }
        return res.json();
    })
    .then(data => {
        todosProdutos = data.products; 
        renderizarProdutos(todosProdutos); 

        // Inicialização de todas as funcionalidades
        anexarEventosIconeCarrinho();
        anexarEventoFinalizarCarrinho();
        
        // NOVO: Inicializa a navegação e o evento CORRIGIDO do mapa
        showPage('home'); 
        anexarEventosNavegacao();
        btnLocalizar.addEventListener('click', obterLocalizacaoUsuario); // Evento exclusivo

        btnCarregarMais.addEventListener('click', () => {
            produtosExibidos += produtosPorVez; 
            renderizarProdutos(todosProdutos);
        });
    })
    /** tratamento de exeções **/
    .catch(error =>{
        console.error("Erro ao carregar produtos da API:", error);
        todosProdutos = [];
        renderizarProdutos(todosProdutos);
        container.insertAdjacentHTML('afterbegin', '<p style="text-align: center; color: orange; margin-bottom: 20px;">Não foi possível carregar produtos da API, exibindo itens genéricos.</p>');
    });