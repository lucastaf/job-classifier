export function useStorage<T>(storage: WxtStorageItem<T, {}>) {
    const [data, setData] = useState<T | null>(null)
    const [isLoading, setIsLoading] = useState<Boolean>(true)

    useEffect(() => {
        storage.getValue().then(res => {
            setData(res)
            setIsLoading(true)
        })
    }, [])

    return { data, isLoading };
}