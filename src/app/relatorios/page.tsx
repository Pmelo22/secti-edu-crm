"use client"

import { useState, useEffect } from "react"
import { PageHeader } from "@/components/navigation/main-navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Calendar } from "@/components/ui/calendar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { 
  FileText, 
  Download, 
  TrendingUp, 
  Calendar as CalendarIcon,
  Users,
  DollarSign,
  BarChart3,
  PieChart,
  Filter,
  Loader2,
  CheckSquare,
  Building2,
  Clock,
  MapPin,
  UserCheck
} from "lucide-react"
import { motion } from "framer-motion"
import { useToast } from "@/hooks/use-toast"
import { DateRange } from "react-day-picker"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import { generateEventsPDF, downloadFile } from "@/lib/utils/document-generator"
import { Event } from "@/lib/types/events"
import { EventsService } from "@/components/eventos/events-service"

interface Stats {
  totalEventos: number
  eventosConfirmados: number
  eventosPendentes: number
  eventosPassados: number
  eventosFuturos: number
  eventosAtivos: number
  totalParticipantes: number
  totalParticipantesUnicos: number
  totalInscricoes: number
  cidadesAtendidas: number
  totalEquipe: number
  eventosPorMes: Array<{ mes: string; quantidade: number }>
  eventosPorCidade: Array<{ cidade: string; quantidade: number }>
  eventosPorStatus: { [key: string]: number }
}

export default function RelatoriosPage() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [eventos, setEventos] = useState<Event[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isLoadingEvents, setIsLoadingEvents] = useState(false)
  
  // Estados para o criador de documentos
  const [selectedEvents, setSelectedEvents] = useState<string[]>([])
  const [dateRange, setDateRange] = useState<DateRange | undefined>()
  const [selectionMode, setSelectionMode] = useState<'manual' | 'date'>('manual')
  const [currentStep, setCurrentStep] = useState<'selection' | 'formatting'>('selection')
  
  // Estados para formatação
  const [includeCharts, setIncludeCharts] = useState(false)
  const [chartTypes, setChartTypes] = useState<string[]>([])
  const [showDocumentPreview, setShowDocumentPreview] = useState(false)
  const [exportFormat, setExportFormat] = useState<'pdf' | 'csv' | 'powerbi' | ''>('')
  const [isGeneratingDocument, setIsGeneratingDocument] = useState(false)
  
  const { toast } = useToast()

  // Carregar estatísticas
  useEffect(() => {
    async function loadStats() {
      try {
        setIsLoading(true)
        const response = await fetch('/api/stats')
        const result = await response.json()
        
        if (result.success) {
          setStats(result.data)
        } else {
          throw new Error(result.error || 'Erro ao carregar estatísticas')
        }
      } catch (error) {
        console.error('Erro ao carregar estatísticas:', error)
        toast({
          title: "Erro",
          description: "Não foi possível carregar as estatísticas.",
          variant: "destructive",
        })
      } finally {
        setIsLoading(false)
      }
    }

    loadStats()
  }, [toast])

  // Carregar eventos para seleção
  useEffect(() => {
    async function loadEvents() {
      try {
        setIsLoadingEvents(true)
        const result = await EventsService.fetchEvents({})
        
        if (result.success) {
          setEventos(result.data)
        }
      } catch (error) {
        console.error('Erro ao carregar eventos:', error)
        toast({
          title: "Erro",
          description: "Não foi possível carregar os eventos.",
          variant: "destructive",
        })
      } finally {
        setIsLoadingEvents(false)
      }
    }

    loadEvents()
  }, [toast])

  const handleEventSelect = (eventId: string, checked: boolean) => {
    if (checked) {
      setSelectedEvents(prev => [...prev, eventId])
    } else {
      setSelectedEvents(prev => prev.filter(id => id !== eventId))
    }
  }

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedEvents(eventos.map(evento => evento.id))
    } else {
      setSelectedEvents([])
    }
  }

  const getEventsByDateRange = () => {
    if (!dateRange?.from || !dateRange?.to) {
      return []
    }

    return eventos.filter(evento => {
      const eventDate = new Date(evento.start_date)
      return eventDate >= dateRange.from! && eventDate <= dateRange.to!
    })
  }

  const getSelectedEventsData = () => {
    if (selectionMode === 'manual') {
      return eventos.filter(evento => selectedEvents.includes(evento.id))
    } else {
      return getEventsByDateRange()
    }
  }

  const handleChartTypeToggle = (chartType: string, checked: boolean) => {
    if (checked) {
      setChartTypes(prev => [...prev, chartType])
    } else {
      setChartTypes(prev => prev.filter(type => type !== chartType))
    }
  }

  const generateDocument = async (format: 'pdf' | 'csv' | 'powerbi') => {
    setIsGeneratingDocument(true)
    
    try {
      const selectedEventsData = getSelectedEventsData()
      
      // Preparar dados do documento
      const documentData = {
        format,
        events: selectedEventsData,
        charts: includeCharts ? chartTypes : [],
        stats: stats,
        selectionMode,
        dateRange,
        generatedAt: new Date().toISOString()
      }

      if (format === 'pdf') {
        // Para PDF, gerar localmente usando jsPDF
        const pdfBlob = generateEventsPDF(selectedEventsData, {
          includeCharts,
          chartTypes: includeCharts ? chartTypes : [],
          stats: stats
        })
        
        const filename = `relatorio-eventos-${new Date().toISOString().split('T')[0]}.pdf`
        downloadFile(pdfBlob, filename, 'application/pdf')
        
        toast({
          title: "PDF gerado com sucesso!",
          description: `Relatório completo: ${filename}`,
        })
      } else {
        // Para CSV e PowerBI, usar a API backend
        const response = await fetch('/api/documents/generate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(documentData)
        })

        if (!response.ok) {
          throw new Error(`Erro HTTP: ${response.status}`)
        }

        const blob = await response.blob()
        let filename = ''
        let description = ''
        let contentType = ''

        switch (format) {
          case 'csv':
            filename = `dados-eventos-${new Date().toISOString().split('T')[0]}.csv`
            description = 'Planilha CSV com dados dos eventos selecionados'
            contentType = 'text/csv'
            break
          case 'powerbi':
            filename = `dashboard-eventos-${new Date().toISOString().split('T')[0]}.json`
            description = 'Dados formatados para Power BI'
            contentType = 'application/json'
            break
        }

        downloadFile(blob, filename, contentType)

        toast({
          title: "Documento gerado com sucesso!",
          description: `${description}: ${filename}`,
        })
      }

    } catch (error) {
      console.error('Erro ao gerar documento:', error)
      toast({
        title: "Erro ao gerar documento",
        description: "Não foi possível gerar o documento. Tente novamente.",
        variant: "destructive",
      })
    } finally {
      setIsGeneratingDocument(false)
    }
  }

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-96">
          <div className="flex items-center space-x-2">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
            <span className="text-muted-foreground">Carregando relatórios...</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <PageHeader
        title="Relatórios"
        description="Analise o desempenho dos eventos e crie documentos personalizados"
        breadcrumb={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Relatórios" }
        ]}
      />

      {/* Cards de Estatísticas Dinâmicas */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total de Eventos</CardTitle>
                <CalendarIcon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalEventos}</div>
                <p className="text-xs text-muted-foreground">
                  {stats.eventosConfirmados} confirmados • {stats.eventosPendentes} pendentes
                </p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Participantes Inscritos</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalParticipantes}</div>
                <p className="text-xs text-muted-foreground">
                  {stats.totalParticipantesUnicos} participantes únicos cadastrados
                </p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Eventos Ativos</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.eventosAtivos}</div>
                <p className="text-xs text-muted-foreground">
                  Eventos futuros confirmados e pendentes
                </p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Cidades Atendidas</CardTitle>
                <Building2 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.cidadesAtendidas}</div>
                <p className="text-xs text-muted-foreground">
                  Municípios impactados pelos eventos
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      )}

      {/* Criador de Documentos */}
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <FileText className="h-5 w-5" />
            <span>Criador de Documentos</span>
          </CardTitle>
          <CardDescription>
            Crie relatórios personalizados selecionando eventos e definindo a formatação
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={currentStep} onValueChange={(value) => setCurrentStep(value as 'selection' | 'formatting')}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="selection">1. Seleção de Eventos</TabsTrigger>
              <TabsTrigger value="formatting">2. Formatação do Documento</TabsTrigger>
            </TabsList>

            <TabsContent value="selection" className="space-y-6 mt-6">
              {/* Modo de Seleção */}
              <div className="space-y-4">
                <Label className="text-base font-medium">Modo de Seleção</Label>
                <div className="flex gap-4">
                  <Button
                    variant={selectionMode === 'manual' ? 'default' : 'outline'}
                    onClick={() => setSelectionMode('manual')}
                    className="flex items-center gap-2"
                  >
                    <CheckSquare className="h-4 w-4" />
                    Seleção Manual
                  </Button>
                  <Button
                    variant={selectionMode === 'date' ? 'default' : 'outline'}
                    onClick={() => setSelectionMode('date')}
                    className="flex items-center gap-2"
                  >
                    <CalendarIcon className="h-4 w-4" />
                    Por Período
                  </Button>
                </div>
              </div>

              <Separator />

              {selectionMode === 'manual' ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label className="text-base font-medium">Selecionar Eventos Manualmente</Label>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleSelectAll(selectedEvents.length !== eventos.length)}
                    >
                      {selectedEvents.length === eventos.length ? 'Desmarcar Todos' : 'Selecionar Todos'}
                    </Button>
                  </div>

                  {isLoadingEvents ? (
                    <div className="flex items-center justify-center py-8">
                      <div className="flex items-center space-x-2">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span className="text-muted-foreground">Carregando eventos...</span>
                      </div>
                    </div>
                  ) : (
                    <div className="grid gap-3 max-h-96 overflow-y-auto">
                      {eventos.map((evento) => (
                        <div
                          key={evento.id}
                          className="flex items-start space-x-3 p-3 rounded-lg border hover:bg-muted/50"
                        >
                          <Checkbox
                            id={evento.id}
                            checked={selectedEvents.includes(evento.id)}
                            onCheckedChange={(checked: boolean) => handleEventSelect(evento.id, checked)}
                          />
                          <div className="flex-1 space-y-1">
                            <Label htmlFor={evento.id} className="text-sm font-medium cursor-pointer">
                              {evento.title}
                            </Label>
                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                              <div className="flex items-center gap-1">
                                <CalendarIcon className="h-3 w-3" />
                                {format(new Date(evento.start_date), "dd/MM/yyyy", { locale: ptBR })}
                              </div>
                              {evento.cidade && (
                                <div className="flex items-center gap-1">
                                  <MapPin className="h-3 w-3" />
                                  {evento.cidade}
                                </div>
                              )}
                              <div className="flex items-center gap-1">
                                <UserCheck className="h-3 w-3" />
                                {evento.current_participants} participantes
                              </div>
                            </div>
                            <Badge variant="outline" className="text-xs">
                              {evento.status}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="text-sm text-muted-foreground">
                    {selectedEvents.length} eventos selecionados
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <Label className="text-base font-medium">Selecionar por Período</Label>
                  <div className="flex flex-col lg:flex-row gap-6">
                    <div className="space-y-2">
                      <Label className="text-sm">Período dos eventos</Label>
                      <Calendar
                        mode="range"
                        selected={dateRange}
                        onSelect={setDateRange}
                        numberOfMonths={2}
                        locale={ptBR}
                        className="rounded-md border"
                      />
                    </div>
                    <div className="flex-1 space-y-4">
                      <div className="text-sm text-muted-foreground">
                        {dateRange?.from && dateRange?.to && (
                          <div>
                            Período selecionado: {format(dateRange.from, "dd/MM/yyyy", { locale: ptBR })} até {format(dateRange.to, "dd/MM/yyyy", { locale: ptBR })}
                          </div>
                        )}
                      </div>
                      
                      {dateRange?.from && dateRange?.to && (
                        <div className="space-y-3">
                          <Label className="text-sm font-medium">
                            Eventos encontrados ({getEventsByDateRange().length})
                          </Label>
                          <div className="max-h-64 overflow-y-auto space-y-2">
                            {getEventsByDateRange().map((evento) => (
                              <div key={evento.id} className="p-2 rounded border bg-muted/30">
                                <div className="font-medium text-sm">{evento.title}</div>
                                <div className="text-xs text-muted-foreground">
                                  {format(new Date(evento.start_date), "dd/MM/yyyy", { locale: ptBR })} • {evento.cidade}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </TabsContent>

            <TabsContent value="formatting" className="space-y-6 mt-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Configurações de Formatação */}
                <div className="space-y-6">
                  <div className="space-y-4">
                    <Label className="text-base font-medium">Opções de Formatação</Label>
                    
                    <div className="space-y-4">
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="include-charts"
                          checked={includeCharts}
                          onCheckedChange={(checked: boolean) => setIncludeCharts(checked)}
                        />
                        <Label htmlFor="include-charts">Incluir gráficos no documento</Label>
                      </div>

                      {includeCharts && (
                        <div className="ml-6 space-y-3">
                          <Label className="text-sm font-medium">Tipos de Gráficos</Label>
                          <div className="grid gap-3">
                            {[
                              { id: 'bar-events-month', label: 'Eventos por mês', icon: BarChart3 },
                              { id: 'pie-events-status', label: 'Eventos por status', icon: PieChart },
                              { id: 'bar-participants', label: 'Participantes por evento', icon: BarChart3 },
                              { id: 'pie-events-city', label: 'Eventos por cidade', icon: PieChart },
                            ].map((chart) => (
                              <div key={chart.id} className="flex items-center space-x-2">
                                <Checkbox
                                  id={chart.id}
                                  checked={chartTypes.includes(chart.id)}
                                  onCheckedChange={(checked: boolean) => handleChartTypeToggle(chart.id, checked)}
                                />
                                <Label htmlFor={chart.id} className="flex items-center gap-2 text-sm">
                                  <chart.icon className="h-4 w-4" />
                                  {chart.label}
                                </Label>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <Label className="text-base font-medium">Resumo do Documento</Label>
                    <div className="bg-muted/50 p-4 rounded-lg space-y-2">
                      <div className="text-sm">
                        <strong>Eventos selecionados:</strong> {getSelectedEventsData().length}
                      </div>
                      <div className="text-sm">
                        <strong>Modo de seleção:</strong> {selectionMode === 'manual' ? 'Manual' : 'Por período'}
                      </div>
                      {dateRange?.from && dateRange?.to && selectionMode === 'date' && (
                        <div className="text-sm">
                          <strong>Período:</strong> {format(dateRange.from, "dd/MM/yyyy", { locale: ptBR })} até {format(dateRange.to, "dd/MM/yyyy", { locale: ptBR })}
                        </div>
                      )}
                      <div className="text-sm">
                        <strong>Gráficos incluídos:</strong> {includeCharts ? chartTypes.length : 0}
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Button
                      onClick={() => setCurrentStep('selection')}
                      variant="outline"
                    >
                      Voltar à Seleção
                    </Button>
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button
                          disabled={getSelectedEventsData().length === 0}
                          className="flex items-center gap-2"
                        >
                          <Download className="h-4 w-4" />
                          Gerar Documento
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Escolha o Formato do Documento</DialogTitle>
                          <DialogDescription>
                            Selecione o formato desejado para o seu relatório. Cada formato tem características específicas.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                          <div className="grid gap-3">
                            <Button
                              variant="outline"
                              className="h-16 flex flex-col items-center justify-center relative"
                              onClick={() => generateDocument('pdf')}
                              disabled={isGeneratingDocument}
                            >
                              <FileText className="h-6 w-6 mb-1" />
                              <span className="font-medium">PDF Completo</span>
                              <span className="text-xs text-muted-foreground">Relatório com gráficos e formatação</span>
                              {includeCharts && (
                                <Badge variant="secondary" className="absolute top-1 right-1 text-xs">
                                  +{chartTypes.length} gráficos
                                </Badge>
                              )}
                            </Button>

                            <Button
                              variant="outline"
                              className="h-16 flex flex-col items-center justify-center"
                              onClick={() => generateDocument('csv')}
                              disabled={isGeneratingDocument}
                            >
                              <FileText className="h-6 w-6 mb-1" />
                              <span className="font-medium">Planilha CSV</span>
                              <span className="text-xs text-muted-foreground">Dados para análise em Excel</span>
                            </Button>

                            <Button
                              variant="outline"
                              className="h-16 flex flex-col items-center justify-center relative"
                              onClick={() => generateDocument('powerbi')}
                              disabled={isGeneratingDocument}
                            >
                              <BarChart3 className="h-6 w-6 mb-1" />
                              <span className="font-medium">Dashboard Power BI</span>
                              <span className="text-xs text-muted-foreground">Relatório interativo avançado</span>
                              <Badge variant="default" className="absolute top-1 right-1 text-xs">
                                Recomendado
                              </Badge>
                            </Button>
                          </div>
                        </div>
                        {isGeneratingDocument && (
                          <div className="flex items-center justify-center py-4">
                            <div className="flex items-center space-x-2">
                              <Loader2 className="h-4 w-4 animate-spin" />
                              <span className="text-sm text-muted-foreground">Gerando documento...</span>
                            </div>
                          </div>
                        )}
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>

                {/* Preview do Documento */}
                <div className="space-y-4">
                  <Label className="text-base font-medium">Preview do Documento</Label>
                  <Card className="min-h-96">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg">Relatório de Eventos</CardTitle>
                      <CardDescription>
                        Visualização prévia do documento que será gerado
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {/* Informações Gerais */}
                      <div className="border rounded-lg p-3 bg-muted/30">
                        <h4 className="font-medium text-sm mb-2">📊 Informações Gerais</h4>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div>Total de Eventos: <strong>{getSelectedEventsData().length}</strong></div>
                          <div>Período: {selectionMode === 'date' && dateRange?.from && dateRange?.to 
                            ? `${format(dateRange.from, "dd/MM", { locale: ptBR })} - ${format(dateRange.to, "dd/MM", { locale: ptBR })}`
                            : 'Seleção manual'
                          }</div>
                        </div>
                      </div>

                      {/* Lista de Eventos */}
                      {getSelectedEventsData().length > 0 && (
                        <div className="border rounded-lg p-3 bg-muted/30">
                          <h4 className="font-medium text-sm mb-2">📅 Eventos Selecionados</h4>
                          <div className="space-y-1 max-h-32 overflow-y-auto">
                            {getSelectedEventsData().slice(0, 3).map((evento) => (
                              <div key={evento.id} className="text-xs p-1 bg-white rounded border">
                                <div className="font-medium">{evento.title}</div>
                                <div className="text-muted-foreground">
                                  {format(new Date(evento.start_date), "dd/MM/yyyy", { locale: ptBR })} • {evento.cidade}
                                </div>
                              </div>
                            ))}
                            {getSelectedEventsData().length > 3 && (
                              <div className="text-xs text-muted-foreground text-center py-1">
                                +{getSelectedEventsData().length - 3} eventos adicionais
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Gráficos */}
                      {includeCharts && chartTypes.length > 0 && (
                        <div className="border rounded-lg p-3 bg-muted/30">
                          <h4 className="font-medium text-sm mb-2">📈 Gráficos Incluídos</h4>
                          <div className="grid gap-2">
                            {chartTypes.map((chartType) => {
                              const chartLabels = {
                                'bar-events-month': 'Gráfico de Barras - Eventos por Mês',
                                'pie-events-status': 'Gráfico de Pizza - Status dos Eventos',
                                'bar-participants': 'Gráfico de Barras - Participantes',
                                'pie-events-city': 'Gráfico de Pizza - Eventos por Cidade'
                              }
                              return (
                                <div key={chartType} className="text-xs p-2 bg-white rounded border flex items-center gap-2">
                                  {chartType.includes('bar') ? 
                                    <BarChart3 className="h-3 w-3" /> : 
                                    <PieChart className="h-3 w-3" />
                                  }
                                  {chartLabels[chartType as keyof typeof chartLabels]}
                                </div>
                              )
                            })}
                          </div>
                        </div>
                      )}

                      {getSelectedEventsData().length === 0 && (
                        <div className="text-center py-8 text-muted-foreground">
                          <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" />
                          <div className="text-sm">Selecione eventos para ver o preview</div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
