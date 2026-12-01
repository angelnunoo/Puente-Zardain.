// Carta Digital - Puente de Zardaín
// Sistema editorial con recomendaciones dinámicas

const recomendaciones = {
    raciones: [
        { nombre: 'Huevos rotos con jamón o morcilla', precio: '10,00 €', descripcion: 'Patatas caseras' },
        { nombre: 'Patatas CheeseBacon', precio: '9,00 €', descripcion: 'Con queso fundido y bacon' },
        { nombre: 'Croquetas de jamón', precio: '9,00 €', descripcion: '8 unidades' }
    ],
    hamburguesas: [
        { nombre: 'Hamburguesa Chispón', precio: '9,50 €', descripcion: 'Mismos ingredientes que la chispa pero con 220 gramos de carne' },
        { nombre: 'Hamburguesa Zardaín', precio: '7,50 €', descripcion: 'Carne, rulo de cabra, bacon, lechuga, tomate y mahonesa' },
        { nombre: 'Hamburguesa especial', precio: '6,50 €', descripcion: 'Carne, queso, bacon, huevo, lechuga, tomate y mahonesa' }
    ],
    bocadillos: [
        { nombre: 'Pepito de ternera', precio: '6,00 €', descripcion: 'Bocadillo' },
        { nombre: 'Jamón ibérico', precio: '5,00 € / 6,50 €', descripcion: 'Montado / Bocadillo' },
        { nombre: 'Serranito andaluz', precio: '8,00 €', descripcion: 'Bocadillo' }
    ],
    tostas: [
        { nombre: 'Jamón ibérico y salmorejo', precio: '7,00 €', descripcion: 'Pan tostado crujiente' },
        { nombre: 'Salmón, philadelphia y pepinillos', precio: '7,00 €', descripcion: 'Fresca y cremosa' },
        { nombre: 'Gulas, gambas y ali‑oli', precio: '7,00 €', descripcion: 'Mar y montaña' }
    ],
    sandwiches: [
        { nombre: 'Sándwich Zardaín de pollo', precio: '7,00 €', descripcion: 'Pollo, queso, bacon, lechuga, tomate y mayonesa' },
        { nombre: 'Sándwich Zardaín de salmón', precio: '8,00 €', descripcion: 'Salmón, queso, bacon, huevo, lechuga, tomate y mayonesa' },
        { nombre: 'Sándwich mixto con huevo', precio: '4,50 €', descripcion: 'Jamón york, queso y huevo' }
    ],
    ensaladas: [
        { nombre: 'Rulo de cabra y bacon crujiente', precio: '10,00 €', descripcion: 'Bacon super crujiente' },
        { nombre: 'Ventresca con pimientos asados', precio: '10,00 €', descripcion: 'Ventresca de bonito' },
        { nombre: 'Manzana y nueces con miel y mostaza', precio: '10,00 €', descripcion: 'Vinagreta de mostaza' }
    ],
    bebidas: [
        { nombre: 'Cerveza doble', precio: '2,70 €', descripcion: 'Amstel' },
        { nombre: 'Vino tinto', precio: '2,50 €', descripcion: 'Rioja, Ribera' },
        { nombre: 'Zumo natural', precio: '3,00 €', descripcion: 'Naranja, limón o tomate' }
    ],
    combinados: [
        { nombre: 'Huevo a la plancha', precio: '', descripcion: 'Base' },
        { nombre: 'Pollo', precio: '', descripcion: 'Principal' },
        { nombre: 'Patatas fritas', precio: '8,00 €', descripcion: 'Acompañamiento' }
    ]
};

function actualizarRecomendaciones(categoria) {
    const contenedor = document.querySelector('.most-ordered');
    const platosRecomendados = recomendaciones[categoria];
    
    if (!platosRecomendados) {
        contenedor.style.display = 'none';
        return;
    }
    
    contenedor.style.display = 'grid';
    contenedor.innerHTML = `
        <h2 class="most-ordered-title">Selección de la casa</h2>
        ${platosRecomendados.map(plato => `
            <div class="menu-item">
                <div class="item-header">
                    <div class="item-name">${plato.nombre}</div>
                    <div class="item-price">${plato.precio}</div>
                </div>
                <div class="item-description">${plato.descripcion}</div>
            </div>
        `).join('')}
    `;
}

function showCategory(categoryId) {
    document.querySelectorAll('.category-section').forEach(section => {
        section.classList.remove('active');
    });

    document.querySelectorAll('.category-btn').forEach(button => {
        button.classList.remove('active');
    });

    document.getElementById(categoryId).classList.add('active');
    document.querySelector(`.category-btn[data-category="${categoryId}"]`).classList.add('active');
    
    actualizarRecomendaciones(categoryId);
}

document.addEventListener('DOMContentLoaded', () => {
    showCategory('raciones');
});