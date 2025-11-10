let todosProdutos = [];
let produtosExibidos = 10;
const produtosPorVez = 10;
let carrinho = [];

const container = document.getElementById("produto-card");
const btnCarregarMais = document.getElementById("btn-carregar-mais");

// NOVOS ELEMENTOS DO CARRINHO
const carrinhoModal = document.getElementById("carrinho-modal");
const carrinhoLista = document.getElementById("carrinho-lista");
const carrinhoTotalSpan = document.getElementById("carrinho-valor-total");
const cartIconContainer = document.querySelector(".cart-icon-container");
const closeBtnCarrinho = document.querySelector(".close-btn-carrinho");
const btnFinalizarCarrinho = document.getElementById("btn-finalizar-carrinho");

// --- PRODUTOS GENÉRICOS (FRUTAS E LEGUMES) ---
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

/** Função para atualizar o contador de itens no carrinho **/
function atualizarContadorCarrinho() {
    const totalItens = carrinho.reduce((total, item) => total + item.quantidade, 0);
    document.getElementById('cart-count').textContent = totalItens;
}

// --- FUNÇÕES DO MODAL CARRINHO ---

/** Função para renderizar os itens do carrinho no modal **/
function renderizarCarrinho() {
    carrinhoLista.innerHTML = ''; // Limpa a lista atual
    let totalGeral = 0;

    if (carrinho.length === 0) {
        carrinhoLista.innerHTML = '<p>Seu carrinho está vazio.</p>';
        carrinhoTotalSpan.textContent = '0.00';
        btnFinalizarCarrinho.style.display = 'none';
        return;
    }

    btnFinalizarCarrinho.style.display = 'block';

    carrinho.forEach(item => {
        // Correção de preço: Garante que o item.preco seja tratado como número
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

    // Atualiza o valor total no modal
    carrinhoTotalSpan.textContent = totalGeral.toFixed(2);
}

/** Função para abrir o modal do carrinho **/
function abrirModalCarrinho() {
    renderizarCarrinho(); // Garante que a lista esteja atualizada
    carrinhoModal.style.display = "block";
}

/** Função para fechar o modal do carrinho **/
function fecharModalCarrinho() {
    carrinhoModal.style.display = "none";
}

/** Função para anexar eventos de clique ao botão "Adicionar ao Carrinho" **/
function anexarEventosCarrinho() {
    const botoesCarrinho = document.querySelectorAll(".btn-carrinho");

    botoesCarrinho.forEach(button => {
        button.addEventListener('click', function() {
            const produtoId = this.getAttribute('data-id');
            const produtoNome = this.getAttribute('data-nome');
            
            // Garante que o preço seja float para cálculos futuros
            const produtoPreco = parseFloat(this.getAttribute('data-preco'));

            const itemExistente = carrinho.find(item => item.id == produtoId);

            if (itemExistente) {
                itemExistente.quantidade++;
            } else {
                carrinho.push({
                    id: produtoId,
                    nome: produtoNome,
                    // Armazena o preço como número float
                    preco: produtoPreco, 
                    quantidade: 1
                });
            }

            atualizarContadorCarrinho();
            console.log("Carrinho atualizado:", carrinho);
        });
    });
}

/** Função para anexar eventos de clique aos botões "Comprar (Pix)" e Modal com QR Code **/
function anexarEventosModalPix() {
    const modal = document.getElementById("compra-modal");
    const closeBtn = document.querySelector(".close-btn");
    const produtoNomeSpan = document.getElementById("modal-produto-nome");
    const produtoPrecoSpan = document.getElementById("modal-produto-preco");
    const qrcodeImg = document.getElementById("qrcode-img");

    const botoesComprar = document.querySelectorAll(".btn-comprar");

    botoesComprar.forEach(button => {
        // Ignora o botão de finalizar compra do carrinho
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

    // Fecha o modal PIX ao clicar no 'x'
    closeBtn.onclick = function() {
        modal.style.display = "none";
        qrcodeImg.src = '';
    }

    // Fecha o modal PIX ao clicar fora dele
    window.onclick = function(event) {
        if (event.target == modal) {
            modal.style.display = "none";
            qrcodeImg.src = '';
        }
    }
}

// --- Lógica de Finalizar Compra (do carrinho para o PIX) ---

function anexarEventoFinalizarCarrinho() {
    btnFinalizarCarrinho.addEventListener('click', () => {
        if (carrinho.length === 0) return;

        // Calcula o total geral e a lista de produtos
        // Nota: Garante que item.preco seja tratado como número float
        const totalGeral = carrinho.reduce((acc, item) => acc + (parseFloat(item.preco) * item.quantidade), 0);
        const listaProdutos = carrinho.map(item => `${item.quantidade}x ${item.nome}`).join(', ');

        fecharModalCarrinho();

        // Reutiliza o modal PIX
        const modal = document.getElementById("compra-modal");
        const produtoNomeSpan = document.getElementById("modal-produto-nome");
        const produtoPrecoSpan = document.getElementById("modal-produto-preco");
        const qrcodeImg = document.getElementById("qrcode-img");

        // 1. Preenche o modal com os dados do carrinho
        // Limita a descrição para não estourar o QR Code ou a tela
        produtoNomeSpan.textContent = listaProdutos.length > 80 ? listaProdutos.substring(0, 77) + '...' : listaProdutos;
        produtoPrecoSpan.textContent = totalGeral.toFixed(2);

        // 2. Simula o conteúdo do PIX
        const dadosPix = encodeURIComponent(
            `PIX E-commerce - Chave: 11999999999 | Valor: R$${totalGeral.toFixed(2)} | Pedido: ${listaProdutos.substring(0, 50)}...`
        );

        // 3. Monta a URL da API do QR Code
        const apiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${dadosPix}`;

        // 4. Define o SRC da imagem
        qrcodeImg.src = apiUrl;
        qrcodeImg.alt = `QR Code para a compra total de R$ ${totalGeral.toFixed(2)}`;

        // Exibe o modal PIX
        modal.style.display = "block";
    });
}


/** Função que renderiza os cards e anexa a lógica de eventos **/
function renderizarProdutos(produtosApi) {
    let htmlContent = '';

    const todosOsProdutos = produtosApi.concat(produtosGenericos);
    const produtosParaExibir = Math.min(produtosExibidos, todosOsProdutos.length);

    for(let i = 0; i < produtosParaExibir; i++){
        const produto = todosOsProdutos[i];
        // Garantindo que o preço seja formatado corretamente e armazenado no data-preco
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

    // Atualiza a visibilidade do botão 'Carregar Mais'
    if (produtosExibidos >= todosOsProdutos.length) {
        btnCarregarMais.style.display = 'none';
    } else {
        btnCarregarMais.style.display = 'block';
    }

    // Reanexa a lógica dos botões aos novos elementos
    anexarEventosModalPix();
    anexarEventosCarrinho();
}

// --- Anexa evento de clique ao ícone do carrinho ---

function anexarEventosIconeCarrinho() {
    cartIconContainer.addEventListener('click', abrirModalCarrinho);

    // Fecha o modal do carrinho ao clicar no 'x'
    closeBtnCarrinho.onclick = fecharModalCarrinho;

    // Fecha o modal do carrinho ao clicar fora
    window.addEventListener('click', function(event) {
        if (event.target == carrinhoModal) {
            fecharModalCarrinho();
        }
    });
}


/** busca os dados da api e inicializa **/
fetch("https://dummyjson.com/products?limit=100")
    .then(res => {
        if (!res.ok) {
            throw new Error(`Erro de rede: ${res.status}`);
        }
        return res.json();
    })
    .then(data => {
        todosProdutos = data.products; // Armazena produtos da API
        renderizarProdutos(todosProdutos); // Renderiza a primeira leva

        // Inicializa os eventos principais
        anexarEventosIconeCarrinho();
        anexarEventoFinalizarCarrinho();

        // Adiciona evento ao botão Carregar Mais
        btnCarregarMais.addEventListener('click', () => {
            produtosExibidos += produtosPorVez; // Incrementa a contagem
            renderizarProdutos(todosProdutos); // Renderiza com a nova contagem
        });
    })
    /** tratamento de exeções **/
    .catch(error =>{
        console.error("Erro ao carregar produtos da API:", error);
        // Em caso de erro, renderiza apenas os genéricos
        todosProdutos = [];
        renderizarProdutos(todosProdutos);
        container.insertAdjacentHTML('afterbegin', '<p style="text-align: center; color: orange; margin-bottom: 20px;">Não foi possível carregar produtos da API, exibindo itens genéricos.</p>');
    });