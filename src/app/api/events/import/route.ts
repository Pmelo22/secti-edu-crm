import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import Papa from 'papaparse'
import { isSupabaseConfigured } from '@/lib/supabase/server'

interface CSVRow {
  [key: string]: string
}

interface ColumnMapping {
  csvColumn: string
  dbColumn: string
  transform?: (value: string) => any
}

interface ImportConfig {
  mappings: ColumnMapping[]
  skipFirstRow: boolean
  dateFormat: string
}

// Mapeamentos padrão comuns - incluindo campos específicos do CSV da SECTI
const DEFAULT_MAPPINGS: { [key: string]: string } = {
  // Campos básicos
  'título': 'title',
  'titulo': 'title',
  'nome': 'title',
  'evento': 'title',
  'oficina': 'title', // Para mapear a coluna "Oficina" do CSV
  'nome da atividade': 'description', // Para mapear "Nome da Atividade"
  'nome_popular': 'nome_popular',
  'apelido': 'nome_popular',
  'descrição': 'description',
  'descricao': 'description',
  
  // Datas e horários
  'data_inicio': 'start_date',
  'inicio': 'start_date',
  'data': 'start_date', // Para mapear "Data" do CSV
  'data_fim': 'end_date',
  'fim': 'end_date',
  'turno': 'turno',
  'periodo': 'turno',
  'horário': 'turno', // Para mapear "Horário" do CSV
  'horario': 'turno',
  
  // Localização
  'cidade': 'cidade',
  'município': 'cidade', // Para mapear "Município" do CSV
  'municipio': 'cidade',
  'local': 'local_texto',
  'local da ação': 'local_texto', // Para mapear "Local da Ação" do CSV
  'endereco': 'local_texto',
  'endereço': 'local_texto',
  'modalidade': 'modalidade',
  'tipo': 'modalidade',
  
  // Participantes e público
  'publico_alvo': 'publico_alvo',
  'público_alvo': 'publico_alvo',
  'publico': 'publico_alvo',
  'max_participantes': 'max_participants',
  'vagas': 'max_participants',
  'limite': 'max_participants',
  'impactados em oficinas': 'max_participants', // Para mapear participantes do CSV
  'impactados': 'max_participants',
  
  // Carga horária e instrutores
  'carga_horaria': 'carga_horaria',
  'horas': 'carga_horaria',
  'ch': 'carga_horaria', // Para mapear "CH" do CSV
  'instrutor': 'instructor_name',
  'professor': 'instructor_name',
  'responsavel': 'instructor_name',
  'time': 'instructor_name', // Para mapear "TIME" do CSV (equipe responsável)
  'email_instrutor': 'instructor_email',
  'email': 'instructor_email',
  
  // Preço e status
  'preco': 'price',
  'preço': 'price',
  'valor': 'price',
  'status': 'status',
  'situacao': 'status',
  'situação': 'status',
  
  // Campos educacionais específicos
  'objetivos': 'objetivos',
  'objetivo': 'objetivos',
  'justificativa': 'justificativa',
  'metodologia': 'metodologia',
  'avaliacao': 'avaliacao',
  'avaliação': 'avaliacao',
  'resultado_esperado': 'resultado_esperado',
  'resultado': 'resultado_esperado',
  
  // Endereço
  'cep': 'cep',
  'numero': 'numero',
  'número': 'numero',
  'bairro': 'bairro',
  'estado': 'estado',
  'uf': 'estado',
  
  // Online e certificados
  'online': 'is_online',
  'link': 'online_link',
  'certificado': 'certificate_available',
  'certificados': 'certificate_available', // Para mapear "Certificados" do CSV
  
  // Observações e parcerias
  'notas': 'notas',
  'observacoes': 'notas',
  'observações': 'notas',
  'obs': 'notas', // Para mapear "OBS" do CSV
  'parceiros': 'notas', // Adiciona parceiros às notas por enquanto
  'pasta no drive': 'notas', // Links do drive nas notas
  'planilha bd': 'notas', // Referências de planilhas nas notas
  'suporte': 'notas', // Informações de suporte nas notas
  'agenda': 'notas', // Informações de agenda nas notas
  'revisão': 'notas', // Informações de revisão nas notas
  'revisao': 'notas'
}

// Transformações de dados - incluindo valores específicos do CSV da SECTI
const TRANSFORMATIONS: { [key: string]: (value: string) => any } = {
  turno: (value: string) => {
    const v = value.toLowerCase().trim()
    if (v.includes('manhã') || v.includes('manha') || v === 'm') return 'MANHÃ'
    if (v.includes('tarde') || v === 't') return 'TARDE'
    if (v.includes('noite') || v === 'n') return 'NOITE'
    if (v.includes('integral') || v.includes('dia todo')) return 'MANHÃ' // Mapeia integral para manhã
    return 'MANHÃ' // padrão
  },
  modalidade: (value: string) => {
    const v = value.toLowerCase().trim()
    if (v.includes('presencial') || v === 'p') return 'PRESENCIAL'
    if (v.includes('ead') || v.includes('distância') || v.includes('online')) return 'EAD'
    if (v.includes('híbrido') || v.includes('hibrido') || v.includes('misto')) return 'HIBRIDO'
    return 'PRESENCIAL' // padrão
  },
  status: (value: string) => {
    const v = value.toLowerCase().trim()
    if (v.includes('confirmado') || v.includes('aprovado') || v === 'ok') return 'CONFIRMADO'
    if (v.includes('pendente') || v.includes('aguardando') || v.includes('pendente ofício')) return 'PENDENTE'
    if (v.includes('cancelado')) return 'CANCELADO'
    if (v.includes('adiado')) return 'ADIADO'
    if (v.includes('concluído') || v.includes('concluido') || v.includes('finalizado')) return 'CONCLUIDO'
    if (v.includes('programada') || v.includes('programado') || v.includes('agendado')) return 'CONFIRMADO'
    return 'PENDENTE' // padrão
  },
  is_online: (value: string) => {
    const v = value.toLowerCase().trim()
    return v === 'sim' || v === 's' || v === 'true' || v === '1' || v === 'online'
  },
  certificate_available: (value: string) => {
    const v = value.toLowerCase().trim()
    return v === 'sim' || v === 's' || v === 'true' || v === '1'
  },
  price: (value: string) => {
    const cleaned = value.replace(/[^\d,.-]/g, '').replace(',', '.')
    return parseFloat(cleaned) || 0
  },
  max_participants: (value: string) => {
    // Lida com valores como "--" ou vazios
    const cleaned = value.replace(/[^\d]/g, '')
    const num = parseInt(cleaned) || 0
    return num > 0 ? num : 50 // Se não conseguir parsear ou for 0, usa 50 como padrão
  },
  carga_horaria: (value: string) => {
    const cleaned = value.replace(/[^\d]/g, '')
    const num = parseInt(cleaned) || 0
    return num > 0 ? num : 3 // Se não conseguir parsear, usa 3 como padrão
  }
}

function parseDate(dateStr: string): string {
  if (!dateStr) return new Date().toISOString()
  
  // Tenta vários formatos de data
  const formats = [
    /(\d{1,2})\/(\d{1,2})\/(\d{4})/, // DD/MM/YYYY
    /(\d{4})-(\d{1,2})-(\d{1,2})/, // YYYY-MM-DD
    /(\d{1,2})-(\d{1,2})-(\d{4})/, // DD-MM-YYYY
  ]
  
  for (const format of formats) {
    const match = dateStr.match(format)
    if (match) {
      let year, month, day
      if (format.source.includes('YYYY')) {
        if (format.source.startsWith('(\\d{4})')) {
          [, year, month, day] = match
        } else {
          [, day, month, year] = match
        }
      } else {
        [, day, month, year] = match
      }
      
      const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day))
      return date.toISOString()
    }
  }
  
  // Se não conseguir parsear, usa data atual
  return new Date().toISOString()
}

function cleanCSVData(data: CSVRow[]): CSVRow[] {
  return data.map(row => {
    const cleanRow: CSVRow = {}
    for (const [key, value] of Object.entries(row)) {
      const cleanKey = key.trim().toLowerCase()
      cleanRow[cleanKey] = (value || '').toString().trim()
    }
    return cleanRow
  })
}

function mapCSVToEvent(csvRow: CSVRow, mappings: ColumnMapping[]): any {
  const event: any = {
    // Valores padrão
    cidade: 'São Luís',
    estado: 'MA',
    turno: 'MANHÃ',
    modalidade: 'PRESENCIAL',
    status: 'PENDENTE',
    is_online: false,
    price: 0,
    max_participants: 50,
    current_participants: 0,
    certificate_available: false,
    carga_horaria: 3
  }
  
  // Aplica mapeamentos
  for (const mapping of mappings) {
    const csvValue = csvRow[mapping.csvColumn.toLowerCase()]
    if (csvValue) {
      let transformedValue = csvValue
      
      // Aplica transformações específicas
      if (mapping.transform) {
        transformedValue = mapping.transform(csvValue)
      } else if (TRANSFORMATIONS[mapping.dbColumn]) {
        transformedValue = TRANSFORMATIONS[mapping.dbColumn](csvValue)
      }
      
      // Trata datas especialmente
      if (mapping.dbColumn === 'start_date' || mapping.dbColumn === 'end_date') {
        transformedValue = parseDate(csvValue)
      }
      
      event[mapping.dbColumn] = transformedValue
    }
  }
  
  // Consolida informações adicionais nas notas
  const notesInfo: string[] = []
  
  // Adiciona informações de parceiros
  if (csvRow['parceiros'] && csvRow['parceiros'].trim()) {
    notesInfo.push(`Parceiros: ${csvRow['parceiros']}`)
  }
  
  // Adiciona informações do Drive
  if (csvRow['pasta no drive'] && csvRow['pasta no drive'].trim()) {
    notesInfo.push(`Pasta Drive: ${csvRow['pasta no drive']}`)
  }
  
  // Adiciona referências de planilhas
  if (csvRow['planilha bd'] && csvRow['planilha bd'].trim()) {
    notesInfo.push(`Planilha BD: ${csvRow['planilha bd']}`)
  }
  
  // Adiciona informações de suporte
  if (csvRow['suporte'] && csvRow['suporte'].trim()) {
    notesInfo.push(`Suporte: ${csvRow['suporte']}`)
  }
  
  // Adiciona informações de agenda
  if (csvRow['agenda'] && csvRow['agenda'].trim()) {
    notesInfo.push(`Agenda: ${csvRow['agenda']}`)
  }
  
  // Adiciona observações originais
  if (csvRow['obs'] && csvRow['obs'].trim()) {
    notesInfo.push(`Observações: ${csvRow['obs']}`)
  }
  
  // Adiciona revisão
  if (csvRow['revisão'] && csvRow['revisão'].trim()) {
    notesInfo.push(`Revisão: ${csvRow['revisão']}`)
  }
  
  // Adiciona informações de certificados
  if (csvRow['certificados'] && csvRow['certificados'].trim()) {
    notesInfo.push(`Certificados: ${csvRow['certificados']}`)
  }
  
  // Consolida todas as notas
  if (notesInfo.length > 0) {
    const existingNotes = event.notas || ''
    event.notas = existingNotes ? `${existingNotes}\n\n${notesInfo.join('\n')}` : notesInfo.join('\n')
  }
  
  // Garante que campos obrigatórios existam
  if (!event.title) {
    // Tenta usar o nome da atividade ou oficina como título
    event.title = csvRow['nome da atividade'] || csvRow['oficina'] || 'Evento Importado'
  }
  
  if (!event.local_texto) {
    event.local_texto = csvRow['local da ação'] || 'A definir'
  }
  
  if (!event.start_date) {
    event.start_date = new Date().toISOString()
  }
  
  if (!event.end_date) {
    // Se não tem data fim, usa data início + carga horária (ou 4 horas padrão)
    const startDate = new Date(event.start_date)
    const hours = event.carga_horaria || 4
    startDate.setHours(startDate.getHours() + hours)
    event.end_date = startDate.toISOString()
  }
  
  // Se não tem descrição, usa o nome da atividade
  if (!event.description && csvRow['nome da atividade']) {
    event.description = csvRow['nome da atividade']
  }
  
  return event
}

export async function POST(request: NextRequest) {
  try {
    if (!isSupabaseConfigured) {
      return NextResponse.json({ 
        error: 'Banco de dados não configurado',
        imported: 0,
        errors: ['Supabase não está configurado'] 
      }, { status: 500 })
    }

    const formData = await request.formData()
    const file = formData.get('file') as File
    const configData = formData.get('config') as string
    
    if (!file) {
      return NextResponse.json({ error: 'Nenhum arquivo enviado' }, { status: 400 })
    }
    
    let config: ImportConfig
    try {
      config = configData ? JSON.parse(configData) : { 
        mappings: [], 
        skipFirstRow: true, 
        dateFormat: 'DD/MM/YYYY' 
      }
    } catch (e) {
      return NextResponse.json({ error: 'Configuração inválida' }, { status: 400 })
    }
    
    // Lê o arquivo CSV
    const text = await file.text()
    const parsed = Papa.parse<CSVRow>(text, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header: string) => header.trim().toLowerCase()
    })
    
    if (parsed.errors.length > 0) {
      return NextResponse.json({ 
        error: 'Erro ao processar CSV',
        details: parsed.errors 
      }, { status: 400 })
    }
    
    let csvData = cleanCSVData(parsed.data)
    
    // Se não há mapeamentos configurados, tenta detectar automaticamente
    if (config.mappings.length === 0) {
      const headers = Object.keys(csvData[0] || {})
      config.mappings = headers.map(header => ({
        csvColumn: header,
        dbColumn: DEFAULT_MAPPINGS[header] || header
      })).filter(mapping => 
        // Só mapeia colunas conhecidas
        mapping.dbColumn in DEFAULT_MAPPINGS || 
        Object.values(DEFAULT_MAPPINGS).includes(mapping.dbColumn)
      )
    }
    
    const supabase = await createClient()
    const imported: any[] = []
    const errors: string[] = []
    
    // Processa cada linha
    for (let i = 0; i < csvData.length; i++) {
      try {
        const row = csvData[i]
        const event = mapCSVToEvent(row, config.mappings)
        
        // Adiciona log de auditoria
        const auditData = {
          entidade: 'events',
          entidade_id: 'import',
          acao: 'IMPORT_CSV',
          depois: event,
          autor: 'sistema-import',
          created_at: new Date().toISOString()
        }
        
        const { data, error } = await supabase
          .from('events')
          .insert([event])
          .select()
        
        if (error) {
          errors.push(`Linha ${i + 1}: ${error.message}`)
        } else {
          imported.push(data[0])
          
          // Registra na auditoria
          await supabase
            .from('audit_log')
            .insert([{ ...auditData, entidade_id: data[0].id }])
        }
        
      } catch (err) {
        errors.push(`Linha ${i + 1}: ${err instanceof Error ? err.message : 'Erro desconhecido'}`)
      }
    }
    
    return NextResponse.json({
      success: true,
      imported: imported.length,
      total: csvData.length,
      errors: errors.slice(0, 10), // Limita a 10 erros para não sobrecarregar
      sample: imported.slice(0, 3) // Retorna uma amostra dos dados importados
    })
    
  } catch (error) {
    console.error('Erro na importação:', error)
    return NextResponse.json({ 
      error: 'Erro interno do servidor',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 })
  }
}

// Endpoint para análise prévia do CSV
export async function PUT(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File
    
    if (!file) {
      return NextResponse.json({ error: 'Nenhum arquivo enviado' }, { status: 400 })
    }
    
    const text = await file.text()
    const parsed = Papa.parse<CSVRow>(text, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header: string) => header.trim().toLowerCase(),
      preview: 5 // Só pega as primeiras 5 linhas para análise
    })
    
    if (parsed.errors.length > 0) {
      return NextResponse.json({ 
        error: 'Erro ao processar CSV',
        details: parsed.errors 
      }, { status: 400 })
    }
    
    const csvData = cleanCSVData(parsed.data)
    const headers = Object.keys(csvData[0] || {})
    
    // Sugere mapeamentos automáticos
    const suggestedMappings = headers.map(header => ({
      csvColumn: header,
      dbColumn: DEFAULT_MAPPINGS[header] || '',
      suggestions: Object.entries(DEFAULT_MAPPINGS)
        .filter(([key]) => key.includes(header) || header.includes(key))
        .map(([, value]) => value)
        .slice(0, 3)
    }))
    
    return NextResponse.json({
      headers,
      sampleData: csvData.slice(0, 3),
      suggestedMappings,
      totalRows: parsed.data.length,
      availableColumns: Object.values(DEFAULT_MAPPINGS)
    })
    
  } catch (error) {
    console.error('Erro na análise do CSV:', error)
    return NextResponse.json({ 
      error: 'Erro ao analisar arquivo',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 })
  }
}
