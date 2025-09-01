'use client'

import React, { useState, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Upload, FileText, CheckCircle, AlertCircle, Download, MapPin } from 'lucide-react'
import { NotificationService } from '@/lib/notifications/notification-service'

interface CSVColumn {
  csvColumn: string
  dbColumn: string
  suggestions?: string[]
}

interface ImportResult {
  success: boolean
  imported: number
  total: number
  errors: string[]
  sample?: any[]
}

interface CSVAnalysis {
  headers: string[]
  sampleData: any[]
  suggestedMappings: CSVColumn[]
  totalRows: number
  availableColumns: string[]
}

const AVAILABLE_COLUMNS = [
  { value: 'title', label: 'Título do Evento' },
  { value: 'nome_popular', label: 'Nome Popular' },
  { value: 'description', label: 'Descrição' },
  { value: 'start_date', label: 'Data de Início' },
  { value: 'end_date', label: 'Data de Fim' },
  { value: 'hora_inicio', label: 'Horário de Início' },
  { value: 'hora_fim', label: 'Horário de Fim' },
  { value: 'turno', label: 'Turno (Manhã/Tarde/Noite)' },
  { value: 'cidade', label: 'Cidade' },
  { value: 'local_texto', label: 'Local' },
  { value: 'modalidade', label: 'Modalidade (Presencial/EAD/Híbrido)' },
  { value: 'publico_alvo', label: 'Público Alvo' },
  { value: 'max_participants', label: 'Máximo de Participantes' },
  { value: 'carga_horaria', label: 'Carga Horária' },
  { value: 'instructor_name', label: 'Nome do Instrutor' },
  { value: 'instructor_email', label: 'Email do Instrutor' },
  { value: 'price', label: 'Preço' },
  { value: 'status', label: 'Status' },
  { value: 'objetivos', label: 'Objetivos' },
  { value: 'justificativa', label: 'Justificativa' },
  { value: 'metodologia', label: 'Metodologia' },
  { value: 'avaliacao', label: 'Avaliação' },
  { value: 'resultado_esperado', label: 'Resultado Esperado' },
  { value: 'cep', label: 'CEP' },
  { value: 'numero', label: 'Número' },
  { value: 'bairro', label: 'Bairro' },
  { value: 'estado', label: 'Estado' },
  { value: 'is_online', label: 'É Online (Sim/Não)' },
  { value: 'online_link', label: 'Link Online' },
  { value: 'certificate_available', label: 'Certificado Disponível (Sim/Não)' },
  { value: 'notas', label: 'Notas/Observações' }
]

const CSVImportModal = ({ onImportComplete }: { onImportComplete?: () => void }) => {
  const [isOpen, setIsOpen] = useState(false)
  const [step, setStep] = useState<'upload' | 'mapping' | 'importing' | 'complete'>('upload')
  const [file, setFile] = useState<File | null>(null)
  const [analysis, setAnalysis] = useState<CSVAnalysis | null>(null)
  const [mappings, setMappings] = useState<CSVColumn[]>([])
  const [importResult, setImportResult] = useState<ImportResult | null>(null)
  const [importing, setImporting] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const resetState = () => {
    setStep('upload')
    setFile(null)
    setAnalysis(null)
    setMappings([])
    setImportResult(null)
    setImporting(false)
  }

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0]
    if (selectedFile) {
      if (!selectedFile.name.toLowerCase().endsWith('.csv')) {
        NotificationService.warning(
          'Arquivo inválido',
          'Por favor, selecione um arquivo CSV.'
        )
        return
      }
      setFile(selectedFile)
    }
  }

  const analyzeCSV = async () => {
    if (!file) return

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch('/api/events/import', {
        method: 'PUT',
        body: formData
      })

      if (!response.ok) {
        throw new Error('Erro ao analisar arquivo')
      }

      const analysisData: CSVAnalysis = await response.json()
      setAnalysis(analysisData)
      setMappings(analysisData.suggestedMappings)
      setStep('mapping')

    } catch (error) {
      NotificationService.events.importError(error instanceof Error ? error.message : 'Erro ao analisar arquivo CSV')
    }
  }

  const handleMappingChange = (csvColumn: string, dbColumn: string) => {
    setMappings(prev => prev.map(mapping => 
      mapping.csvColumn === csvColumn 
        ? { ...mapping, dbColumn: dbColumn === '__SKIP__' ? '' : dbColumn }
        : mapping
    ))
  }

  const importData = async () => {
    if (!file || !analysis) return

    setImporting(true)
    setStep('importing')

    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('config', JSON.stringify({
        mappings: mappings.filter(m => m.dbColumn), // Só envia mapeamentos com coluna DB definida
        skipFirstRow: true,
        dateFormat: 'DD/MM/YYYY'
      }))

      const response = await fetch('/api/events/import', {
        method: 'POST',
        body: formData
      })

      const result: ImportResult = await response.json()
      setImportResult(result)
      setStep('complete')

      if (result.success && result.imported > 0) {
        NotificationService.events.importSuccess(result.imported)
        onImportComplete?.()
      } else if (result.errors?.length > 0) {
        NotificationService.events.importError(`${result.imported || 0} eventos importados. Verifique os erros.`)
      }

    } catch (error) {
      NotificationService.events.importError(error instanceof Error ? error.message : 'Erro ao importar dados')
    } finally {
      setImporting(false)
    }
  }

  const downloadTemplate = () => {
    const headers = AVAILABLE_COLUMNS.map(col => col.label).join(',')
    const sampleData = [
      '"Workshop de React", "React Básico", "Aprenda os fundamentos do React", "25/08/2025", "25/08/2025", "09:00", "17:00", "Manhã", "São Luís", "Auditório Principal", "Presencial", "Desenvolvedores", "30", "8", "João Silva", "joao@exemplo.com", "0", "Confirmado", "Ensinar React", "Demanda do mercado", "Aulas práticas", "Projeto final", "Profissionais capacitados", "65000-000", "123", "Centro", "MA", "Não", "", "Sim", "Curso introdutório"'
    ].join('\n')
    
    const csvContent = headers + '\n' + sampleData
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', 'template_eventos.csv')
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      setIsOpen(open)
      if (!open) resetState()
    }}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <Upload className="h-4 w-4" />
          Importar CSV
        </Button>
      </DialogTrigger>
      
      <DialogContent className="w-[95vw] max-w-4xl max-h-[95vh] overflow-y-auto">
        <DialogHeader className="pb-4">
          <DialogTitle className="flex items-center gap-2 text-lg sm:text-xl">
            <FileText className="h-4 w-4 sm:h-5 sm:w-5" />
            Importar Eventos via CSV
          </DialogTitle>
          <DialogDescription className="text-sm sm:text-base">
            Importe eventos em lote a partir de um arquivo CSV do Google Planilhas
          </DialogDescription>
        </DialogHeader>

        {step === 'upload' && (
          <div className="space-y-4 sm:space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base sm:text-lg">Passo 1: Selecionar Arquivo</CardTitle>
                <CardDescription className="text-sm sm:text-base">
                  Escolha um arquivo CSV exportado do Google Planilhas
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 sm:p-6 text-center">
                  <Upload className="mx-auto h-8 w-8 sm:h-12 sm:w-12 text-gray-400" />
                  <div className="mt-4">
                    <Button
                      variant="outline"
                      onClick={() => fileInputRef.current?.click()}
                      className="h-10 sm:h-11"
                    >
                      Escolher Arquivo CSV
                    </Button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".csv"
                      onChange={handleFileSelect}
                      className="hidden"
                    />
                  </div>
                  {file && (
                    <div className="mt-4 text-sm text-gray-600 break-all">
                      Arquivo selecionado: {file.name}
                    </div>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <Button
                    variant="outline"
                    onClick={downloadTemplate}
                    className="gap-2 h-10 sm:h-11"
                  >
                    <Download className="h-4 w-4" />
                    Baixar Template
                  </Button>
                </div>

                <div className="bg-blue-50 p-3 sm:p-4 rounded-lg">
                  <h4 className="font-medium text-blue-900 mb-2 text-sm sm:text-base">Dicas para preparar seu CSV:</h4>
                  <ul className="text-xs sm:text-sm text-blue-800 space-y-1">
                    <li>• Exporte sua planilha do Google Sheets como CSV</li>
                    <li>• Use a primeira linha para cabeçalhos</li>
                    <li>• Datas no formato DD/MM/AAAA</li>
                    <li>• Horários no formato HH:MM (24h), ex: 09:00, 14:30</li>
                    <li>• Turno: Manhã, Tarde ou Noite</li>
                    <li>• Status: Confirmado, Pendente, Cancelado, etc.</li>
                  </ul>
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-end">
              <Button 
                onClick={analyzeCSV} 
                disabled={!file}
                className="gap-2 h-10 sm:h-11"
              >
                <MapPin className="h-4 w-4" />
                Analisar Arquivo
              </Button>
            </div>
          </div>
        )}

        {step === 'mapping' && analysis && (
          <div className="space-y-4 sm:space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base sm:text-lg">Passo 2: Mapear Colunas</CardTitle>
                <CardDescription className="text-sm sm:text-base">
                  Configure como as colunas do CSV devem ser importadas
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-4">
                  <Badge variant="outline">
                    {analysis.totalRows} linhas • {analysis.headers.length} colunas
                  </Badge>
                </div>

                <div className="space-y-4">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Coluna do CSV</TableHead>
                        <TableHead>Dados de Exemplo</TableHead>
                        <TableHead>Mapear para</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {mappings.map((mapping, index) => (
                        <TableRow key={mapping.csvColumn}>
                          <TableCell className="font-medium">
                            {mapping.csvColumn}
                          </TableCell>
                          <TableCell className="text-sm text-gray-600 max-w-[200px] truncate">
                            {analysis.sampleData[0]?.[mapping.csvColumn] || '-'}
                          </TableCell>
                          <TableCell>
                            <Select
                              value={mapping.dbColumn || '__SKIP__'}
                              onValueChange={(value) => handleMappingChange(mapping.csvColumn, value)}
                            >
                              <SelectTrigger className="w-[250px]">
                                <SelectValue placeholder="Selecionar campo..." />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="__SKIP__">Não importar</SelectItem>
                                {AVAILABLE_COLUMNS.map(col => (
                                  <SelectItem key={col.value} value={col.value}>
                                    {col.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {analysis.sampleData.length > 0 && (
                  <div className="mt-6">
                    <h4 className="font-medium mb-2">Prévia dos Dados:</h4>
                    <div className="bg-gray-50 p-4 rounded-lg text-sm overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            {analysis.headers.map(header => (
                              <TableHead key={header} className="text-xs">
                                {header}
                              </TableHead>
                            ))}
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {analysis.sampleData.slice(0, 3).map((row, i) => (
                            <TableRow key={i}>
                              {analysis.headers.map(header => (
                                <TableCell key={header} className="text-xs max-w-[100px] truncate">
                                  {row[header] || '-'}
                                </TableCell>
                              ))}
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <div className="flex flex-col sm:flex-row justify-between gap-3 sm:gap-0">
              <Button 
                variant="outline" 
                onClick={() => setStep('upload')}
                className="h-10 sm:h-11"
              >
                Voltar
              </Button>
              <Button 
                onClick={importData}
                disabled={!mappings.some(m => m.dbColumn)}
                className="gap-2 h-10 sm:h-11"
              >
                <Upload className="h-4 w-4" />
                Iniciar Importação
              </Button>
            </div>
          </div>
        )}

        {step === 'importing' && (
          <div className="space-y-4 sm:space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base sm:text-lg">Passo 3: Importando Dados</CardTitle>
                <CardDescription className="text-sm sm:text-base">
                  Aguarde enquanto os dados são processados...
                </CardDescription>
              </CardHeader>
              <CardContent className="text-center space-y-4">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                <div>Processando arquivo CSV...</div>
                <Progress value={importing ? 50 : 100} className="w-full" />
              </CardContent>
            </Card>
          </div>
        )}

        {step === 'complete' && importResult && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base sm:text-lg flex items-center gap-2">
                  {importResult.success ? (
                    <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-green-600" />
                  ) : (
                    <AlertCircle className="h-4 w-4 sm:h-5 sm:w-5 text-red-600" />
                  )}
                  Importação Concluída
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div className="bg-green-50 p-3 sm:p-4 rounded-lg">
                    <div className="text-xl sm:text-2xl font-bold text-green-600">
                      {importResult.imported}
                    </div>
                    <div className="text-xs sm:text-sm text-green-800">Eventos Importados</div>
                  </div>
                  <div className="bg-gray-50 p-3 sm:p-4 rounded-lg">
                    <div className="text-xl sm:text-2xl font-bold text-gray-600">
                      {importResult.total}
                    </div>
                    <div className="text-xs sm:text-sm text-gray-800">Total de Linhas</div>
                  </div>
                </div>

                {importResult.errors && importResult.errors.length > 0 && (
                  <div className="bg-red-50 p-3 sm:p-4 rounded-lg">
                    <h4 className="font-medium text-red-800 mb-2 text-sm sm:text-base">Erros Encontrados:</h4>
                    <div className="text-xs sm:text-sm text-red-700 space-y-1 max-h-32 overflow-y-auto">
                      {importResult.errors.map((error, index) => (
                        <div key={index}>• {error}</div>
                      ))}
                    </div>
                  </div>
                )}

                {importResult.sample && importResult.sample.length > 0 && (
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <h4 className="font-medium text-blue-800 mb-2">Eventos Importados (exemplo):</h4>
                    <div className="text-sm text-blue-700 space-y-1">
                      {importResult.sample.map((event, index) => (
                        <div key={index}>• {event.title} ({event.start_date.split('T')[0]})</div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <div className="flex flex-col sm:flex-row justify-end gap-2">
              <Button 
                variant="outline" 
                onClick={() => setIsOpen(false)}
                className="h-10 sm:h-11"
              >
                Fechar
              </Button>
              <Button 
                onClick={() => {
                  setIsOpen(false)
                  onImportComplete?.()
                }}
                className="h-10 sm:h-11"
              >
                Ir para Eventos
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

export default CSVImportModal
