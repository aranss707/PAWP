export default function manifest() {
    return {
        name: 'CacaoExpress',
        short_name: 'CacaoExpress',
        description: 'Descubre a la ruta del CacaoExpress y explora la riqueza cultural y natural de Tabasco.',
        start_url: '/',
        display: 'standalone',
        background_color: '#Ffffff',
        theme_color: '#664536',
        icons: [
            {
                src: '/CE_LOGO.svg',
                sizes: '192x192',
                type: 'image/svg+xml',
            },
            {
                src: '/CE_LOGO.svg',
                sizes: '48x48',
                type: 'image/svg+xml',
            }
        ]
    }
}