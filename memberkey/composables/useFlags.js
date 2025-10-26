export const useFlags = () => {
    const getFlagUrl = (imgPath) => {
        console.log('getFlagUrl called with:', imgPath)
        // หากมี imgPath แล้ว
        if (imgPath) {
            // ถ้าเป็น URL เต็ม (http/https) ให้ใช้เลย
            if (imgPath.startsWith('http')) {
                return imgPath
            }
            // ถ้าเป็น path ธรรมดา ให้เติม base URL
            if (imgPath.startsWith('/flags/')) {
                return imgPath
            }
            // ถ้าเป็นชื่อไฟล์เฉยๆ
            return `/flags/${imgPath}`
        }

        // default fallback
        return '/flags/default.svg'
    }

    const preloadFlags = () => {
        const commonFlags = [
            '/flags/thailand.png',
            '/flags/mekong-today.png',
            '/flags/mekong-star.png',
            '/flags/default.png'
        ]

        commonFlags.forEach(flagUrl => {
            const link = document.createElement('link')
            link.rel = 'preload'
            link.as = 'image'
            link.href = flagUrl
            document.head.appendChild(link)
        })
    }

    return {
        getFlagUrl,
        preloadFlags
    }
}
