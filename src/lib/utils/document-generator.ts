import jsPDF from 'jspdf'

interface DocumentData {
  title: string
  generatedAt: string
  stats: {
    totalEventos: number
    selectionMode: string
    dateRange: string
    chartsIncluded: number
  }
  events: Array<{
    title: string
    date: string
    city: string
    status: string
    participants: number
    description: string
  }>
  charts: string[]
}

export function generatePDF(data: DocumentData, filename?: string): Blob {
  const doc = new jsPDF()
  
  // Configurações
  const pageWidth = doc.internal.pageSize.width
  const pageHeight = doc.internal.pageSize.height
  const margin = 20
  let yPosition = margin

  // Função para adicionar nova página se necessário
  const checkPageBreak = (requiredHeight: number) => {
    if (yPosition + requiredHeight > pageHeight - margin) {
      doc.addPage()
      yPosition = margin
    }
  }

  // Função para quebrar texto longo
  const splitText = (text: string, maxWidth: number) => {
    return doc.splitTextToSize(text, maxWidth)
  }

  // Cabeçalho
  doc.setFontSize(20)
  doc.setFont('helvetica', 'bold')
  doc.text(data.title, pageWidth / 2, yPosition, { align: 'center' })
  yPosition += 15

  // Data de geração
  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  const generatedDate = new Date(data.generatedAt).toLocaleString('pt-BR')
  doc.text(`Gerado em: ${generatedDate}`, pageWidth / 2, yPosition, { align: 'center' })
  yPosition += 20

  // Linha separadora
  doc.setDrawColor(200, 200, 200)
  doc.line(margin, yPosition, pageWidth - margin, yPosition)
  yPosition += 15

  // Resumo Executivo
  checkPageBreak(30)
  doc.setFontSize(16)
  doc.setFont('helvetica', 'bold')
  doc.text('Resumo Executivo', margin, yPosition)
  yPosition += 10

  doc.setFontSize(11)
  doc.setFont('helvetica', 'normal')
  doc.text(`• Total de eventos: ${data.stats.totalEventos}`, margin + 5, yPosition)
  yPosition += 7
  doc.text(`• Modo de seleção: ${data.stats.selectionMode}`, margin + 5, yPosition)
  yPosition += 7
  doc.text(`• Período: ${data.stats.dateRange}`, margin + 5, yPosition)
  yPosition += 7
  doc.text(`• Gráficos incluídos: ${data.stats.chartsIncluded}`, margin + 5, yPosition)
  yPosition += 20

  // Gráficos incluídos (se houver)
  if (data.charts.length > 0) {
    checkPageBreak(20 + (data.charts.length * 7))
    doc.setFontSize(16)
    doc.setFont('helvetica', 'bold')
    doc.text('Gráficos Incluídos', margin, yPosition)
    yPosition += 10

    doc.setFontSize(11)
    doc.setFont('helvetica', 'normal')
    data.charts.forEach((chart) => {
      doc.text(`• ${chart}`, margin + 5, yPosition)
      yPosition += 7
    })
    yPosition += 15
  }

  // Lista de Eventos
  checkPageBreak(30)
  doc.setFontSize(16)
  doc.setFont('helvetica', 'bold')
  doc.text('Eventos Selecionados', margin, yPosition)
  yPosition += 15

  // Cabeçalho da tabela
  doc.setFontSize(10)
  doc.setFont('helvetica', 'bold')
  doc.setFillColor(240, 240, 240)
  doc.rect(margin, yPosition - 5, pageWidth - 2 * margin, 10, 'F')
  
  const colWidths = [60, 25, 40, 25, 25]
  const colPositions = [margin + 2, margin + colWidths[0], margin + colWidths[0] + colWidths[1], 
                       margin + colWidths[0] + colWidths[1] + colWidths[2], 
                       margin + colWidths[0] + colWidths[1] + colWidths[2] + colWidths[3]]
  
  doc.text('Título', colPositions[0], yPosition)
  doc.text('Data', colPositions[1], yPosition)
  doc.text('Cidade', colPositions[2], yPosition)
  doc.text('Status', colPositions[3], yPosition)
  doc.text('Part.', colPositions[4], yPosition)
  yPosition += 10

  // Dados dos eventos
  doc.setFont('helvetica', 'normal')
  data.events.forEach((event, index) => {
    checkPageBreak(15)
    
    // Linha alternada
    if (index % 2 === 0) {
      doc.setFillColor(250, 250, 250)
      doc.rect(margin, yPosition - 5, pageWidth - 2 * margin, 10, 'F')
    }

    // Truncar título se muito longo
    const titleText = event.title.length > 35 ? event.title.substring(0, 32) + '...' : event.title
    const cityText = event.city.length > 20 ? event.city.substring(0, 17) + '...' : event.city
    
    doc.text(titleText, colPositions[0], yPosition)
    doc.text(event.date, colPositions[1], yPosition)
    doc.text(cityText, colPositions[2], yPosition)
    doc.text(event.status, colPositions[3], yPosition)
    doc.text(event.participants.toString(), colPositions[4], yPosition)
    yPosition += 10
  })

  // Rodapé
  const totalPages = doc.getNumberOfPages()
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i)
    doc.setFontSize(8)
    doc.setFont('helvetica', 'normal')
    doc.text(`Página ${i} de ${totalPages}`, pageWidth / 2, pageHeight - 10, { align: 'center' })
    doc.text('SECTI - Secretaria de Ciência, Tecnologia e Inovação', pageWidth / 2, pageHeight - 5, { align: 'center' })
  }

  // Retornar blob ao invés de fazer download
  return doc.output('blob')
}

// Nova função que aceita eventos diretamente
export function generateEventsPDF(events: any[], options: {
  includeCharts?: boolean
  chartTypes?: string[]
  stats?: any
}): Blob {
  const doc = new jsPDF()

  // Configurações da página
  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const margin = 20
  let yPosition = margin

  // Cabeçalho principal
  doc.setFontSize(20)
  doc.setFont('helvetica', 'bold')
  doc.text('Relatório de Eventos', pageWidth / 2, yPosition, { align: 'center' })
  yPosition += 15

  // Data de geração
  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  const currentDate = new Date().toLocaleDateString('pt-BR')
  doc.text(`Gerado em: ${currentDate}`, pageWidth / 2, yPosition, { align: 'center' })
  yPosition += 20

  // Estatísticas se incluídas
  if (options.stats) {
    doc.setFontSize(14)
    doc.setFont('helvetica', 'bold')
    doc.text('Resumo Estatístico', margin, yPosition)
    yPosition += 10

    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    
    const statsText = [
      `Total de Eventos: ${options.stats.eventos}`,
      `Participantes: ${options.stats.participantes}`,
      `Eventos Ativos: ${options.stats.eventosAtivos}`,
      `Cidades Atendidas: ${options.stats.cidadesAtendidas}`
    ]

    statsText.forEach(stat => {
      doc.text(stat, margin, yPosition)
      yPosition += 8
    })
    
    yPosition += 10
  }

  // Título da tabela de eventos
  doc.setFontSize(14)
  doc.setFont('helvetica', 'bold')
  doc.text('Lista de Eventos', margin, yPosition)
  yPosition += 15

  // Cabeçalho da tabela
  const colPositions = [margin, margin + 50, margin + 120, margin + 150, margin + 170]
  const headers = ['Título', 'Data', 'Cidade', 'Status', 'Part.']

  doc.setFontSize(10)
  doc.setFont('helvetica', 'bold')
  headers.forEach((header, index) => {
    doc.text(header, colPositions[index], yPosition)
  })
  
  // Linha separadora
  yPosition += 3
  doc.line(margin, yPosition, pageWidth - margin, yPosition)
  yPosition += 8

  // Dados dos eventos
  doc.setFont('helvetica', 'normal')
  events.forEach((event) => {
    // Verificar se precisa de nova página
    if (yPosition > pageHeight - 30) {
      doc.addPage()
      yPosition = margin
    }

    const eventDate = new Date(event.start_date).toLocaleDateString('pt-BR')
    const cityText = event.location?.city || 'N/A'
    
    doc.text(event.title.substring(0, 25), colPositions[0], yPosition)
    doc.text(eventDate, colPositions[1], yPosition)
    doc.text(cityText, colPositions[2], yPosition)
    doc.text(event.status, colPositions[3], yPosition)
    doc.text((event.participants || 0).toString(), colPositions[4], yPosition)
    yPosition += 10
  })

  // Rodapé
  const totalPages = doc.getNumberOfPages()
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i)
    doc.setFontSize(8)
    doc.setFont('helvetica', 'normal')
    doc.text(`Página ${i} de ${totalPages}`, pageWidth / 2, pageHeight - 10, { align: 'center' })
    doc.text('SECTI - Secretaria de Ciência, Tecnologia e Inovação', pageWidth / 2, pageHeight - 5, { align: 'center' })
  }

  // Retornar blob
  return doc.output('blob')
}

export function downloadFile(content: string | Blob, filename: string, mimeType: string) {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mimeType })
  const url = window.URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  window.URL.revokeObjectURL(url)
}
