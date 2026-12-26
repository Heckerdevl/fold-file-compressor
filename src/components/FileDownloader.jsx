export function download(data,name) {
  const link = document.createElement('a')
  const url = URL.createObjectURL(data instanceof File ? data : new Blob([data],{type:'application/octet-stream'}))
  link.href = url
  link.download = name
  link.click()
  setTimeout(()=>URL.revokeObjectURL(url),10000)
}

