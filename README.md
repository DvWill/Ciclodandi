# Ciclodandi

Estrutura organizada para deploy de site estatico.

## Estrutura

```text
CICLODAND/
├── index.html
├── pages/
│   ├── produto-1.html
│   ├── produto-2.html
│   ├── produto-3.html
│   ├── produto-4.html
│   ├── produto-5.html
│   └── produto-6.html
└── assets/
    ├── css/
    │   └── light-theme.css
    ├── images/
    │   ├── branding/
    │   └── products/
    ├── videos/
    │   └── products/
    └── source/
        └── uploads/
```

## Como publicar

1. Envie a pasta inteira `CICLODAND` para o seu repositorio ou painel de hospedagem.
2. Defina `index.html` como pagina inicial do site.
3. Publique mantendo a estrutura de pastas exatamente como esta.

## Observacoes

- A home esta pronta para funcionar sem os scripts do editor antigo.
- Os arquivos em `assets/source/uploads/` foram mantidos apenas como backup dos envios originais.
- As paginas internas usam caminhos relativos, entao funcionam bem em deploy estatico comum.
