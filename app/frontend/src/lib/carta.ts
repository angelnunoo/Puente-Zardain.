// Generado a partir de la carta publicada (carta/index.html). Si cambia la carta, actualizar aquí.
export type CartaVariant = { label: string; price: number | null }
export type CartaItem = { name: string; description?: string; variants: CartaVariant[] }
export type CartaCategory = { id: string; name: string; note?: string; items: CartaItem[] }

export const CARTA: CartaCategory[] = [
  {
    "id": "raciones",
    "name": "Raciones",
    "items": [
      {
        "name": "Braviolis",
        "variants": [
          {
            "label": "",
            "price": 7.5
          }
        ]
      },
      {
        "name": "Huevos rotos con jamón o morcilla",
        "variants": [
          {
            "label": "",
            "price": 10
          }
        ]
      },
      {
        "name": "Huevos rotos con gulas",
        "variants": [
          {
            "label": "",
            "price": 10.5
          }
        ]
      },
      {
        "name": "Patatas CheeseBacon",
        "variants": [
          {
            "label": "",
            "price": 9
          }
        ]
      },
      {
        "name": "Queso frito con mermelada",
        "variants": [
          {
            "label": "",
            "price": 9.5
          }
        ]
      },
      {
        "name": "Oreja a la plancha",
        "variants": [
          {
            "label": "",
            "price": 10
          }
        ]
      },
      {
        "name": "Callos",
        "variants": [
          {
            "label": "",
            "price": 9.5
          }
        ]
      },
      {
        "name": "Tiras de pollo con ali‑oli de chocolate",
        "variants": [
          {
            "label": "",
            "price": 9
          }
        ]
      },
      {
        "name": "Croquetas de jamón",
        "variants": [
          {
            "label": "",
            "price": 8.5
          }
        ]
      },
      {
        "name": "Morcilla",
        "variants": [
          {
            "label": "",
            "price": 9
          }
        ]
      },
      {
        "name": "Alitas de pollo",
        "variants": [
          {
            "label": "",
            "price": 10
          }
        ]
      },
      {
        "name": "Rulo de cabra con cebolla caramelizada",
        "variants": [
          {
            "label": "",
            "price": 11
          }
        ]
      },
      {
        "name": "Gambas al ajillo",
        "variants": [
          {
            "label": "",
            "price": 12.5
          }
        ]
      },
      {
        "name": "Cazón adobado con ali‑oli",
        "variants": [
          {
            "label": "",
            "price": 10.5
          }
        ]
      },
      {
        "name": "Calamares rebozados",
        "variants": [
          {
            "label": "",
            "price": 13.5
          }
        ]
      },
      {
        "name": "Sepia a la plancha",
        "variants": [
          {
            "label": "",
            "price": 9.5
          }
        ]
      },
      {
        "name": "Lacón a feira",
        "variants": [
          {
            "label": "",
            "price": 19
          }
        ]
      },
      {
        "name": "Jamón ibérico",
        "variants": [
          {
            "label": "",
            "price": 14.5
          }
        ]
      },
      {
        "name": "Gambón a la plancha",
        "variants": [
          {
            "label": "",
            "price": null
          }
        ]
      }
    ]
  },
  {
    "id": "hamburguesas",
    "name": "Hamburguesas",
    "note": "Todas las hamburguesas pueden ser de pollo empanado",
    "items": [
      {
        "name": "Hamburguesa normal",
        "description": "Carne, queso, lechuga, tomate y mahonesa",
        "variants": [
          {
            "label": "",
            "price": 5.5
          }
        ]
      },
      {
        "name": "Hamburguesa especial",
        "description": "Carne, queso, bacon, huevo, lechuga, tomate y mahonesa",
        "variants": [
          {
            "label": "",
            "price": 6.5
          }
        ]
      },
      {
        "name": "Hamburguesa Lolillo",
        "description": "Carne, queso, bacon, champiñones, lechuga, tomate y mahonesa",
        "variants": [
          {
            "label": "",
            "price": 7
          }
        ]
      },
      {
        "name": "Hamburguesa Zardaín",
        "description": "Carne, rulo de cabra, bacon, lechuga, tomate y mahonesa",
        "variants": [
          {
            "label": "",
            "price": 7.5
          }
        ]
      },
      {
        "name": "Hamburguesa Chispa",
        "description": "Carne de ternera aliñada, rulo de cabra, cebolla caramelizada, lechuga, tomate, brava y ali‑oli",
        "variants": [
          {
            "label": "",
            "price": 8
          }
        ]
      },
      {
        "name": "Hamburguesa Chispón",
        "description": "Atrévete con 220 gr. de nuestra carne especial",
        "variants": [
          {
            "label": "",
            "price": 9.5
          }
        ]
      },
      {
        "name": "Hamburguesa vegetariana",
        "description": "Carne de Heura, queso, lechuga, tomate y mahonesa",
        "variants": [
          {
            "label": "",
            "price": 8.5
          }
        ]
      }
    ]
  },
  {
    "id": "bocadillos",
    "name": "Bocadillos y montados",
    "note": "Extras: montado +0,30 € y bocadillos +0,50 €",
    "items": [
      {
        "name": "Pepito de ternera",
        "description": "Bocadillo",
        "variants": [
          {
            "label": "",
            "price": 6
          }
        ]
      },
      {
        "name": "Bacon especial",
        "variants": [
          {
            "label": "Montado",
            "price": 4.5
          },
          {
            "label": "Bocadillo",
            "price": 6
          }
        ]
      },
      {
        "name": "Oreja con salsa brava",
        "variants": [
          {
            "label": "Montado",
            "price": 4.5
          },
          {
            "label": "Bocadillo",
            "price": 6
          }
        ]
      },
      {
        "name": "Jamón ibérico",
        "variants": [
          {
            "label": "Montado",
            "price": 5
          },
          {
            "label": "Bocadillo",
            "price": 6.5
          }
        ]
      },
      {
        "name": "Calamares con ali‑oli",
        "variants": [
          {
            "label": "Montado",
            "price": 5.5
          },
          {
            "label": "Bocadillo",
            "price": 7
          }
        ]
      },
      {
        "name": "Pollo, lechuga y mahonesa",
        "variants": [
          {
            "label": "Montado",
            "price": 4
          },
          {
            "label": "Bocadillo",
            "price": 5
          }
        ]
      },
      {
        "name": "Bacon",
        "variants": [
          {
            "label": "Montado",
            "price": 3.5
          },
          {
            "label": "Bocadillo",
            "price": 4.5
          }
        ]
      },
      {
        "name": "Tortilla de patata o francesa",
        "variants": [
          {
            "label": "Montado",
            "price": 3.5
          },
          {
            "label": "Bocadillo",
            "price": 4.5
          }
        ]
      },
      {
        "name": "Morcilla",
        "variants": [
          {
            "label": "Montado",
            "price": 3.5
          },
          {
            "label": "Bocadillo",
            "price": 4.5
          }
        ]
      },
      {
        "name": "Picadillo de chorizo",
        "variants": [
          {
            "label": "Montado",
            "price": 3.5
          },
          {
            "label": "Bocadillo",
            "price": 4.5
          }
        ]
      },
      {
        "name": "Lomo",
        "variants": [
          {
            "label": "Montado",
            "price": 4
          },
          {
            "label": "Bocadillo",
            "price": 5
          }
        ]
      },
      {
        "name": "Atún, tomate y mahonesa",
        "variants": [
          {
            "label": "Montado",
            "price": 3.5
          },
          {
            "label": "Bocadillo",
            "price": 4.5
          }
        ]
      },
      {
        "name": "Serranito andaluz",
        "description": "Bocadillo",
        "variants": [
          {
            "label": "",
            "price": 8
          }
        ]
      },
      {
        "name": "Piripi Sevillano",
        "description": "Bocadillo",
        "variants": [
          {
            "label": "",
            "price": 6
          }
        ]
      },
      {
        "name": "Campero Malagueño",
        "description": "Bocadillo",
        "variants": [
          {
            "label": "",
            "price": 6
          }
        ]
      }
    ]
  },
  {
    "id": "tostas",
    "name": "Tostas",
    "note": "Todas las tostas a 7,00 €",
    "items": [
      {
        "name": "Jamón ibérico y salmorejo",
        "variants": [
          {
            "label": "",
            "price": 7
          }
        ]
      },
      {
        "name": "Salmón, ali‑oli y tomate natural",
        "variants": [
          {
            "label": "",
            "price": 7
          }
        ]
      },
      {
        "name": "Salmón, philadelphia y pepinillos",
        "variants": [
          {
            "label": "",
            "price": 7
          }
        ]
      },
      {
        "name": "Gulas, gambas y ali‑oli",
        "variants": [
          {
            "label": "",
            "price": 7
          }
        ]
      },
      {
        "name": "Mousse, rulo de cabra y cebolla caramelizada",
        "variants": [
          {
            "label": "",
            "price": 7
          }
        ]
      },
      {
        "name": "Espárragos trigueros, queso y jamón ibérico",
        "variants": [
          {
            "label": "",
            "price": 7
          }
        ]
      },
      {
        "name": "Solomillo de cerdo y torta del Casar",
        "variants": [
          {
            "label": "",
            "price": 7
          }
        ]
      }
    ]
  },
  {
    "id": "sandwiches",
    "name": "Sándwiches",
    "items": [
      {
        "name": "Sándwich mixto",
        "variants": [
          {
            "label": "",
            "price": 3.5
          }
        ]
      },
      {
        "name": "Sándwich mixto con huevo",
        "variants": [
          {
            "label": "",
            "price": 4.5
          }
        ]
      },
      {
        "name": "Sándwich Zardaín de pollo",
        "description": "York, queso, bacon, pollo, lechuga, tomate y mahonesa",
        "variants": [
          {
            "label": "",
            "price": 7
          }
        ]
      },
      {
        "name": "Sándwich Zardaín de salmón",
        "description": "York, queso, bacon, salmón, huevo, lechuga, tomate y mahonesa",
        "variants": [
          {
            "label": "",
            "price": 8
          }
        ]
      },
      {
        "name": "Sándwich vegetal",
        "variants": [
          {
            "label": "",
            "price": 6
          }
        ]
      }
    ]
  },
  {
    "id": "ensaladas",
    "name": "Ensaladas",
    "items": [
      {
        "name": "Ensalada mixta",
        "variants": [
          {
            "label": "",
            "price": 8
          }
        ]
      },
      {
        "name": "Rulo de cabra y bacon crujiente",
        "variants": [
          {
            "label": "",
            "price": 10
          }
        ]
      },
      {
        "name": "Ventresca con pimientos asados",
        "variants": [
          {
            "label": "",
            "price": 10
          }
        ]
      },
      {
        "name": "Manzana y nueces con miel y mostaza",
        "variants": [
          {
            "label": "",
            "price": 10
          }
        ]
      },
      {
        "name": "Tomate al Manolillo",
        "variants": [
          {
            "label": "",
            "price": 7
          }
        ]
      }
    ]
  },
  {
    "id": "combinados",
    "name": "Platos combinados",
    "items": [
      {
        "name": "Precio del plato combinado",
        "description": "Haz tu propia combinación",
        "variants": [
          {
            "label": "",
            "price": 8
          }
        ]
      }
    ]
  }
]

export const COMBINADO_BLOQUES: { title: string; options: string[] }[] = [
  {
    "title": "Base",
    "options": [
      "Huevo a la plancha",
      "Tortilla francesa"
    ]
  },
  {
    "title": "Principal",
    "options": [
      "Bacon",
      "Lomo",
      "Pollo",
      "Panceta",
      "Morcilla",
      "Calamares",
      "Croquetas",
      "Filete de ternera +2,00 €"
    ]
  },
  {
    "title": "Acompañamiento",
    "options": [
      "Patatas",
      "Ensalada"
    ]
  }
]
