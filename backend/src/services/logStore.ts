type Log = {
  time: string
  message: string
}

let logs: Log[] = []

export const addLog = (message: string) => {
  logs.unshift({
    time: new Date().toLocaleTimeString(),
    message,
  })
}

export const getLogs = () => logs