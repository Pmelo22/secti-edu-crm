"use client"

import { useState, useEffect } from "react"
import { PageHeader } from "@/components/navigation/main-navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DatePickerWithRange } from "@/components/ui/date-range-picker"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  FileText, 
  Download, 
  TrendingUp, 
  Calendar,
  Users,
  DollarSign,
  BarChart3,
  PieChart,
  Filter,
  Loader2
} from "lucide-react"
import { motion } from "framer-motion"
import { useToast } from "@/hooks/use-toast"
import { DateRange } from "react-day-picker"

interface RelatorioEvento {
  id: string
  nome: string
  data: string
  totalInscricoes: number
  inscricoesConfirmadas: number
  receita: number
  ocupacao: number
  status: string
}

interface EstatisticasGerais {
  totalEventos: number
  eventosAtivos: number
  eventosCompletos: number
  totalInscricoes: number
  receitaTotal: number
  eventosPorMes: { mes: string; quantidade: number }[]
  inscricoesPorMes: { mes: string; quantidade: number }[]
}

export default function RelatoriosPage() {
  const [relatorios, setRelatorios] = useState<RelatorioEvento[]>([])
  const [estatisticas, setEstatisticas] = useState<EstatisticasGerais | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isExporting, setIsExporting] = useState(false)
  const [dateRange, setDateRange] = useState<DateRange | undefined>()
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [isExportModalOpen, setIsExportModalOpen] = useState(false)
  const [exportConfig, setExportConfig] = useState({
    tipo: "eventos",
    formato: "csv"
  })
  const { toast } = useToast()

  // Carregar dados
  useEffect(() => {
    async function loadData() {
      try {
        setIsLoading(true)
        
        // Simular carregamento de dados
        const relatoriosMock: RelatorioEvento[] = [
          {
            id: "1",
            nome: "Workshop de React",
            data: "2024-12-20",
            totalInscricoes: 25,
            inscricoesConfirmadas: 20,
            receita: 3000,
            ocupacao: 83.3,
            status: "published"
          },
          {
            id: "2", 
            nome: "Curso de Design UX/UI",
            data: "2024-12-15",
            totalInscricoes: 18,
            inscricoesConfirmadas: 16,
            receita: 3200,
            ocupacao: 90,
            status: "completed"
          },
          {
            id: "3",
            nome: "Seminário de IA",
            data: "2024-12-25",
            totalInscricoes: 45,
            inscricoesConfirmadas: 42,
            receita: 6300,
            ocupacao: 93.3,
            status: "published"
          }
        ]

        const estatisticasMock: EstatisticasGerais = {
          totalEventos: 45,
          eventosAtivos: 12,
          eventosCompletos: 28,
          totalInscricoes: 890,
          receitaTotal: 125800,
          eventosPorMes: [
            { mes: 'Jan', quantidade: 8 },
            { mes: 'Fev', quantidade: 6 },
            { mes: 'Mar', quantidade: 10 },
            { mes: 'Abr', quantidade: 7 },
            { mes: 'Mai', quantidade: 9 },
            { mes: 'Jun', quantidade: 5 }
          ],
          inscricoesPorMes: [
            { mes: 'Jan', quantidade: 120 },
            { mes: 'Fev', quantidade: 95 },
            { mes: 'Mar', quantidade: 180 },
            { mes: 'Abr', quantidade: 140 },
            { mes: 'Mai', quantidade: 165 },
            { mes: 'Jun', quantidade: 190 }
          ]
        }

        await new Promise(resolve => setTimeout(resolve, 800))
        
        setRelatorios(relatoriosMock)
        setEstatisticas(estatisticasMock)
      } catch (error) {
        console.error('Erro ao carregar relatórios:', error)
        toast({
          title: "Erro",
          description: "Não foi possível carregar os relatórios.",
          variant: "destructive",
        })
      } finally {
        setIsLoading(false)
      }
    }

    loadData()
  }, [toast])

  const handleExport = async () => {
    try {
      setIsExporting(true)
      
      // Simular exportação
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      const filename = `relatorio-${exportConfig.tipo}-${new Date().toISOString().split('T')[0]}.${exportConfig.formato}`
      
      toast({
        title: "Relatório exportado",
        description: `O arquivo ${filename} foi gerado com sucesso.`,
      })
      
      setIsExportModalOpen(false)
    } catch (error) {
      toast({
        title: "Erro na exportação",
        description: "Não foi possível gerar o relatório.",
        variant: "destructive",
      })
    } finally {
      setIsExporting(false)
    }
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  const getStatusBadge = (status: string) => {
    const statusMap = {
      published: { label: "Publicado", variant: "default" as const },
      completed: { label: "Concluído", variant: "secondary" as const },
      cancelled: { label: "Cancelado", variant: "destructive" as const },
      draft: { label: "Rascunho", variant: "outline" as const }
    }
    
    const statusInfo = statusMap[status as keyof typeof statusMap] || statusMap.draft
    return (
      <Badge variant={statusInfo.variant}>
        {statusInfo.label}
      </Badge>
    )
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
        description="Analise o desempenho dos eventos e gere relatórios detalhados"
        breadcrumb={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Relatórios" }
        ]}
        actions={
          <Dialog open={isExportModalOpen} onOpenChange={setIsExportModalOpen}>
            <DialogTrigger asChild>
              <Button>
                <Download className="h-4 w-4 mr-2" />
                Exportar Relatório
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Exportar Relatório</DialogTitle>
                <DialogDescription>
                  Selecione o tipo e formato do relatório que deseja exportar.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="tipo" className="text-right">
                    Tipo
                  </Label>
                  <Select
                    value={exportConfig.tipo}
                    onValueChange={(value) => setExportConfig(prev => ({ ...prev, tipo: value }))}
                  >
                    <SelectTrigger className="col-span-3">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="eventos">Relatório de Eventos</SelectItem>
                      <SelectItem value="inscricoes">Relatório de Inscrições</SelectItem>
                      <SelectItem value="receita">Relatório de Receita</SelectItem>
                      <SelectItem value="participantes">Relatório de Participantes</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="formato" className="text-right">
                    Formato
                  </Label>
                  <Select
                    value={exportConfig.formato}
                    onValueChange={(value) => setExportConfig(prev => ({ ...prev, formato: value }))}
                  >
                    <SelectTrigger className="col-span-3">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="csv">CSV</SelectItem>
                      <SelectItem value="pdf">PDF</SelectItem>
                      <SelectItem value="excel">Excel</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setIsExportModalOpen(false)}>
                  Cancelar
                </Button>
                <Button onClick={handleExport} disabled={isExporting}>
                  {isExporting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Exportar
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        }
      />

      {/* Estatísticas Gerais */}
      {estatisticas && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total de Eventos</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{estatisticas.totalEventos}</div>
                <p className="text-xs text-muted-foreground">
                  {estatisticas.eventosAtivos} ativos, {estatisticas.eventosCompletos} completos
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
                <CardTitle className="text-sm font-medium">Total de Inscrições</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{estatisticas.totalInscricoes}</div>
                <p className="text-xs text-muted-foreground">
                  +12% em relação ao mês anterior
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
                <CardTitle className="text-sm font-medium">Receita Total</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(estatisticas.receitaTotal)}</div>
                <p className="text-xs text-muted-foreground">
                  +8% em relação ao mês anterior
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
                <CardTitle className="text-sm font-medium">Taxa de Ocupação</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">88.5%</div>
                <p className="text-xs text-muted-foreground">
                  +5.2% em relação ao mês anterior
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      )}

      <Tabs defaultValue="eventos" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="eventos">Relatório de Eventos</TabsTrigger>
          <TabsTrigger value="graficos">Gráficos e Análises</TabsTrigger>
          <TabsTrigger value="exportacao">Exportação</TabsTrigger>
        </TabsList>

        <TabsContent value="eventos" className="space-y-6">
          {/* Filtros */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Filter className="h-5 w-5" />
                <span>Filtros</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="dateRange">Período</Label>
                  <DatePickerWithRange
                    date={dateRange}
                    onDateChange={setDateRange}
                    placeholder="Selecione o período"
                  />
                </div>
                <div>
                  <Label htmlFor="status">Status</Label>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos os Status</SelectItem>
                      <SelectItem value="published">Publicado</SelectItem>
                      <SelectItem value="completed">Concluído</SelectItem>
                      <SelectItem value="cancelled">Cancelado</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-end">
                  <Button className="w-full">
                    Aplicar Filtros
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Tabela de Eventos */}
          <Card>
            <CardHeader>
              <CardTitle>Relatório Detalhado de Eventos</CardTitle>
              <CardDescription>
                Visualize o desempenho detalhado de cada evento
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-2">Evento</th>
                      <th className="text-left p-2">Data</th>
                      <th className="text-left p-2">Status</th>
                      <th className="text-right p-2">Inscrições</th>
                      <th className="text-right p-2">Confirmadas</th>
                      <th className="text-right p-2">Ocupação</th>
                      <th className="text-right p-2">Receita</th>
                    </tr>
                  </thead>
                  <tbody>
                    {relatorios.map((evento, index) => (
                      <motion.tr
                        key={evento.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="border-b hover:bg-muted/50"
                      >
                        <td className="p-2 font-medium">{evento.nome}</td>
                        <td className="p-2">
                          {new Date(evento.data).toLocaleDateString('pt-BR')}
                        </td>
                        <td className="p-2">
                          {getStatusBadge(evento.status)}
                        </td>
                        <td className="p-2 text-right">{evento.totalInscricoes}</td>
                        <td className="p-2 text-right">{evento.inscricoesConfirmadas}</td>
                        <td className="p-2 text-right">{evento.ocupacao.toFixed(1)}%</td>
                        <td className="p-2 text-right font-medium">
                          {formatCurrency(evento.receita)}
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="graficos" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <BarChart3 className="h-5 w-5" />
                  <span>Eventos por Mês</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center text-muted-foreground">
                  Gráfico de barras será implementado aqui
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <PieChart className="h-5 w-5" />
                  <span>Inscrições por Mês</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center text-muted-foreground">
                  Gráfico de pizza será implementado aqui
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="exportacao" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <FileText className="h-5 w-5" />
                <span>Opções de Exportação</span>
              </CardTitle>
              <CardDescription>
                Exporte relatórios em diferentes formatos para análise externa
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button
                  variant="outline"
                  className="h-20 flex flex-col items-center justify-center"
                  onClick={() => {
                    setExportConfig({ tipo: "eventos", formato: "csv" })
                    setIsExportModalOpen(true)
                  }}
                >
                  <FileText className="h-6 w-6 mb-2" />
                  Relatório CSV
                </Button>

                <Button
                  variant="outline" 
                  className="h-20 flex flex-col items-center justify-center"
                  onClick={() => {
                    setExportConfig({ tipo: "eventos", formato: "pdf" })
                    setIsExportModalOpen(true)
                  }}
                >
                  <FileText className="h-6 w-6 mb-2" />
                  Relatório PDF
                </Button>

                <Button
                  variant="outline"
                  className="h-20 flex flex-col items-center justify-center"
                  onClick={() => {
                    setExportConfig({ tipo: "eventos", formato: "excel" })
                    setIsExportModalOpen(true)
                  }}
                >
                  <FileText className="h-6 w-6 mb-2" />
                  Relatório Excel
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
