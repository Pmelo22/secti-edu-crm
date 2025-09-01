'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Search, X, UserPlus, Trash2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

interface Participant {
  id: string;
  nome: string;
  cpf: string;
  created_at: string;
}

interface ParticipantsModalProps {
  isOpen: boolean;
  onClose: () => void;
  eventId: string;
  eventTitle: string;
}

const participantSchema = z.object({
  nome: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  cpf: z.string().min(11, 'CPF deve ter 11 dígitos').max(14, 'CPF inválido'),
});

type ParticipantFormData = z.infer<typeof participantSchema>;

export default function ParticipantsModal({ isOpen, onClose, eventId, eventTitle }: ParticipantsModalProps) {
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [addingParticipant, setAddingParticipant] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ParticipantFormData>({
    resolver: zodResolver(participantSchema),
  });

  // Carregar participantes do evento
  const loadParticipants = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/events/${eventId}/participants`);
      if (response.ok) {
        const result = await response.json();
        // A API retorna os dados em result.data
        const eventParticipants = result.data || [];
        // Extrair os dados dos participantes da estrutura event_participantes
        const participantsData = eventParticipants.map((ep: any) => ({
          id: ep.participante.id,
          nome: ep.participante.nome,
          cpf: ep.participante.cpf,
          created_at: ep.data_participacao
        }));
        setParticipants(participantsData);
      }
    } catch (error) {
      console.error('Erro ao carregar participantes:', error);
    } finally {
      setLoading(false);
    }
  };

  // Adicionar participante
  const onSubmit = async (data: ParticipantFormData) => {
    try {
      setAddingParticipant(true);
      
      // Limpar CPF (remover pontos e traços)
      const cleanCpf = data.cpf.replace(/[.-]/g, '');
      
      const response = await fetch(`/api/events/${eventId}/participants`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          nome: data.nome,
          cpf: cleanCpf,
        }),
      });

      if (response.ok) {
        reset();
        loadParticipants();
      } else {
        const error = await response.json();
        console.error('Erro ao adicionar participante:', error);
      }
    } catch (error) {
      console.error('Erro ao adicionar participante:', error);
    } finally {
      setAddingParticipant(false);
    }
  };

  // Remover participante
  const removeParticipant = async (participantId: string) => {
    try {
      const response = await fetch(`/api/events/${eventId}/participants/${participantId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        loadParticipants();
      } else {
        const error = await response.json();
        console.error('Erro ao remover participante:', error);
        alert('Erro ao remover participante: ' + (error.error || 'Erro desconhecido'));
      }
    } catch (error) {
      console.error('Erro ao remover participante:', error);
      alert('Erro ao remover participante: ' + (error as Error).message);
    }
  };

  // Filtrar participantes
  const filteredParticipants = participants.filter(participant =>
    participant.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    participant.cpf.includes(searchTerm)
  );

  useEffect(() => {
    if (isOpen) {
      loadParticipants();
    }
  }, [isOpen]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent 
        className="overflow-hidden flex flex-col max-h-[95vh]"
        style={{
          maxWidth: 'min(90vw, 1200px)',
          width: 'min(90vw, 1200px)',
          minWidth: 'min(320px, 90vw)',
          minHeight: 'min(400px, 80vh)'
        }}
      >
        <DialogHeader className="border-b pb-3 sm:pb-4 flex-shrink-0">
          <DialogTitle className="text-lg sm:text-xl font-semibold text-gray-800 truncate">
            Participantes - {eventTitle}
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-3 sm:p-6">
          {/* Formulário de adicionar participante */}
          <div className="bg-gray-50 p-3 sm:p-6 rounded-lg mb-4 sm:mb-8">
            <h3 className="text-base sm:text-lg font-medium text-gray-800 mb-3 sm:mb-6 flex items-center gap-2">
              <UserPlus className="w-4 h-4 sm:w-5 sm:h-5" />
              Adicionar Participante
            </h3>
            
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-3 sm:space-y-6">
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-6 sm:items-end">
                <div className="flex-1">
                  <Label htmlFor="nome" className="text-sm font-medium text-gray-700 mb-2 block">
                    Nome Completo
                  </Label>
                  <Input
                    id="nome"
                    {...register('nome')}
                    placeholder="Digite o nome completo"
                    className="h-10 sm:h-12 text-sm sm:text-base"
                  />
                  {errors.nome && (
                    <p className="text-xs sm:text-sm text-red-600 mt-1">{errors.nome.message}</p>
                  )}
                </div>
                
                <div className="w-full sm:w-64">
                  <Label htmlFor="cpf" className="text-sm font-medium text-gray-700 mb-2 block">
                    CPF
                  </Label>
                  <Input
                    id="cpf"
                    {...register('cpf')}
                    placeholder="000.000.000-00"
                    className="h-10 sm:h-12 text-sm sm:text-base"
                  />
                  {errors.cpf && (
                    <p className="text-xs sm:text-sm text-red-600 mt-1">{errors.cpf.message}</p>
                  )}
                </div>
                
                <Button 
                  type="submit" 
                  disabled={addingParticipant}
                  className="bg-blue-600 hover:bg-blue-700 text-white h-10 sm:h-12 px-4 sm:px-8 text-sm sm:text-base w-full sm:w-auto"
                >
                  {addingParticipant ? 'Adicionando...' : 'Adicionar Participante'}
                </Button>
              </div>
            </form>
          </div>

          {/* Lista de participantes */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 sm:mb-6 space-y-3 sm:space-y-0">
              <h3 className="text-base sm:text-lg font-medium text-gray-800">
                Lista de Participantes ({participants.length})
              </h3>
              
              {/* Campo de busca */}
              <div className="relative w-full sm:w-80">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 sm:w-5 sm:h-5" />
                <Input
                  placeholder="Buscar por nome ou CPF..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 sm:pl-12 h-10 sm:h-12 text-sm sm:text-base"
                />
              </div>
            </div>

            {loading ? (
              <div className="text-center py-8 sm:py-12">
                <p className="text-gray-500 text-base sm:text-lg">Carregando participantes...</p>
              </div>
            ) : filteredParticipants.length === 0 ? (
              <div className="text-center py-8 sm:py-12">
                <p className="text-gray-500 text-base sm:text-lg">
                  {searchTerm ? 'Nenhum participante encontrado' : 'Nenhum participante cadastrado'}
                </p>
              </div>
            ) : (
              <div className="space-y-2 sm:space-y-3 max-h-64 sm:max-h-[500px] overflow-y-auto">
                {filteredParticipants.map((participant) => (
                  <div
                    key={participant.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between p-3 sm:p-4 bg-white border rounded-lg hover:bg-gray-50 transition-colors space-y-2 sm:space-y-0"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-800 text-sm sm:text-base truncate">{participant.nome}</p>
                      <p className="text-xs sm:text-sm text-gray-500 mt-1">CPF: {participant.cpf}</p>
                    </div>
                    
                    <div className="flex items-center justify-between sm:justify-end gap-2 sm:gap-3">
                      <Badge variant="secondary" className="text-xs sm:text-sm px-2 sm:px-3 py-1">
                        Presente
                      </Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeParticipant(participant.id)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50 p-1.5 sm:p-2"
                      >
                        <Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="border-t pt-3 sm:pt-6 px-3 sm:px-6 flex justify-end gap-2 sm:gap-3 flex-shrink-0">
          <Button variant="outline" onClick={onClose} className="px-4 sm:px-8 py-2 sm:py-3 text-sm sm:text-base">
            Fechar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
