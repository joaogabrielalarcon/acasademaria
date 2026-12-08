export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      aprovadores_config: {
        Row: {
          colaborador_id: string | null
          created_at: string
          id: string
          papel_aprovador: Database["public"]["Enums"]["user_role"]
          tipo_projeto: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          colaborador_id?: string | null
          created_at?: string
          id?: string
          papel_aprovador: Database["public"]["Enums"]["user_role"]
          tipo_projeto: string
          updated_at?: string
        }
        Update: {
          colaborador_id?: string | null
          created_at?: string
          id?: string
          papel_aprovador?: Database["public"]["Enums"]["user_role"]
          tipo_projeto?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "aprovadores_config_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "aprovadores_config_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores_basico"
            referencedColumns: ["id"]
          },
        ]
      }
      areas: {
        Row: {
          ativo: boolean
          cor: string | null
          created_at: string
          descricao: string | null
          id: string
          nome: string
          ordem: number | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          cor?: string | null
          created_at?: string
          descricao?: string | null
          id?: string
          nome: string
          ordem?: number | null
        }
        Update: {
          ativo?: boolean
          cor?: string | null
          created_at?: string
          descricao?: string | null
          id?: string
          nome?: string
          ordem?: number | null
        }
        Relationships: []
      }
      assessor_dependencias: {
        Row: {
          colaborador_id: string | null
          created_at: string | null
          descricao_entrega: string
          id: string
          status_entrega: string
          tarefa_id: string
          tempo_estimado_dias: number
        }
        ComputedFields: never
        Insert: {
          colaborador_id?: string | null
          created_at?: string | null
          descricao_entrega: string
          id?: string
          status_entrega?: string
          tarefa_id: string
          tempo_estimado_dias?: number
        }
        Update: {
          colaborador_id?: string | null
          created_at?: string | null
          descricao_entrega?: string
          id?: string
          status_entrega?: string
          tarefa_id?: string
          tempo_estimado_dias?: number
        }
        Relationships: [
          {
            foreignKeyName: "assessor_dependencias_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assessor_dependencias_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores_basico"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assessor_dependencias_tarefa_id_fkey"
            columns: ["tarefa_id"]
            isOneToOne: false
            referencedRelation: "assessor_tarefas"
            referencedColumns: ["id"]
          },
        ]
      }
      assessor_tarefas: {
        Row: {
          created_at: string | null
          descricao: string | null
          id: string
          prazo: string | null
          prioridade: string
          status: string
          titulo: string
          updated_at: string | null
          usuario_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          descricao?: string | null
          id?: string
          prazo?: string | null
          prioridade?: string
          status?: string
          titulo: string
          updated_at?: string | null
          usuario_id: string
        }
        Update: {
          created_at?: string | null
          descricao?: string | null
          id?: string
          prazo?: string | null
          prioridade?: string
          status?: string
          titulo?: string
          updated_at?: string | null
          usuario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "assessor_tarefas_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assessor_tarefas_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "colaboradores_basico"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_price_changes: {
        Row: {
          changed_at: string
          changed_by: string | null
          changed_by_nome: string | null
          entity_id: string
          entity_table: string
          fornecedor_id: string | null
          id: string
          metadata: NonNullable<Json>
          preco_anterior: number | null
          preco_novo: number | null
        }
        ComputedFields: never
        Insert: {
          changed_at?: string
          changed_by?: string | null
          changed_by_nome?: string | null
          entity_id: string
          entity_table: string
          fornecedor_id?: string | null
          id?: string
          metadata?: NonNullable<Json>
          preco_anterior?: number | null
          preco_novo?: number | null
        }
        Update: {
          changed_at?: string
          changed_by?: string | null
          changed_by_nome?: string | null
          entity_id?: string
          entity_table?: string
          fornecedor_id?: string | null
          id?: string
          metadata?: NonNullable<Json>
          preco_anterior?: number | null
          preco_novo?: number | null
        }
        Relationships: []
      }
      audit_status_changes: {
        Row: {
          acao: string | null
          antes: Json | null
          changed_at: string
          changed_by: string | null
          changed_by_nome: string | null
          depois: Json | null
          entity_id: string
          entity_table: string
          id: string
          metadata: NonNullable<Json>
          status_anterior: string | null
          status_novo: string | null
        }
        ComputedFields: never
        Insert: {
          acao?: string | null
          antes?: Json | null
          changed_at?: string
          changed_by?: string | null
          changed_by_nome?: string | null
          depois?: Json | null
          entity_id: string
          entity_table: string
          id?: string
          metadata?: NonNullable<Json>
          status_anterior?: string | null
          status_novo?: string | null
        }
        Update: {
          acao?: string | null
          antes?: Json | null
          changed_at?: string
          changed_by?: string | null
          changed_by_nome?: string | null
          depois?: Json | null
          entity_id?: string
          entity_table?: string
          id?: string
          metadata?: NonNullable<Json>
          status_anterior?: string | null
          status_novo?: string | null
        }
        Relationships: []
      }
      calendario_eventos: {
        Row: {
          cliente_id: string | null
          colaborador_id: string | null
          concluido: boolean
          created_at: string
          created_by: string | null
          data: string
          descricao: string | null
          id: string
          observacoes: string | null
          projeto_id: string | null
          recorrente: boolean
          responsavel_id: string | null
          tipo: string
          titulo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cliente_id?: string | null
          colaborador_id?: string | null
          concluido?: boolean
          created_at?: string
          created_by?: string | null
          data: string
          descricao?: string | null
          id?: string
          observacoes?: string | null
          projeto_id?: string | null
          recorrente?: boolean
          responsavel_id?: string | null
          tipo?: string
          titulo: string
          updated_at?: string
        }
        Update: {
          cliente_id?: string | null
          colaborador_id?: string | null
          concluido?: boolean
          created_at?: string
          created_by?: string | null
          data?: string
          descricao?: string | null
          id?: string
          observacoes?: string | null
          projeto_id?: string | null
          recorrente?: boolean
          responsavel_id?: string | null
          tipo?: string
          titulo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "calendario_eventos_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendario_eventos_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendario_eventos_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores_basico"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendario_eventos_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendario_eventos_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos_ultima_visita"
            referencedColumns: ["projeto_id"]
          },
          {
            foreignKeyName: "calendario_eventos_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendario_eventos_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "colaboradores_basico"
            referencedColumns: ["id"]
          },
        ]
      }
      cargos_mo: {
        Row: {
          ativo: boolean | null
          created_at: string | null
          id: string
          membros: string | null
          nome: string
          salario_diario: number | null
          salario_mensal: number
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean | null
          created_at?: string | null
          id?: string
          membros?: string | null
          nome: string
          salario_diario?: never
          salario_mensal: number
        }
        Update: {
          ativo?: boolean | null
          created_at?: string | null
          id?: string
          membros?: string | null
          nome?: string
          salario_diario?: never
          salario_mensal?: number
        }
        Relationships: []
      }
      catalogo_apelidos: {
        Row: {
          apelido: string
          apelido_norm: string
          confianca: string
          criado_em: string
          criado_por: string | null
          id: string
          item_id: string
          tipo: string
        }
        ComputedFields: never
        Insert: {
          apelido: string
          apelido_norm: string
          confianca?: string
          criado_em?: string
          criado_por?: string | null
          id?: string
          item_id: string
          tipo: string
        }
        Update: {
          apelido?: string
          apelido_norm?: string
          confianca?: string
          criado_em?: string
          criado_por?: string | null
          id?: string
          item_id?: string
          tipo?: string
        }
        Relationships: []
      }
      categorias_plantas: {
        Row: {
          ativo: boolean
          campos_obrigatorios: Json | null
          created_at: string
          id: string
          nome: string
          ordem: number | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          campos_obrigatorios?: Json | null
          created_at?: string
          id?: string
          nome: string
          ordem?: number | null
        }
        Update: {
          ativo?: boolean
          campos_obrigatorios?: Json | null
          created_at?: string
          id?: string
          nome?: string
          ordem?: number | null
        }
        Relationships: []
      }
      categorias_servico: {
        Row: {
          ativo: boolean
          cor: string | null
          created_at: string
          id: string
          nome: string
          ordem: number | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          cor?: string | null
          created_at?: string
          id?: string
          nome: string
          ordem?: number | null
        }
        Update: {
          ativo?: boolean
          cor?: string | null
          created_at?: string
          id?: string
          nome?: string
          ordem?: number | null
        }
        Relationships: []
      }
      cliente_atividades: {
        Row: {
          acao: string
          cliente_id: string
          created_at: string
          dados_extras: Json | null
          descricao: string
          entidade_id: string | null
          id: string
          tipo: string
          usuario_id: string | null
        }
        ComputedFields: never
        Insert: {
          acao: string
          cliente_id: string
          created_at?: string
          dados_extras?: Json | null
          descricao: string
          entidade_id?: string | null
          id?: string
          tipo: string
          usuario_id?: string | null
        }
        Update: {
          acao?: string
          cliente_id?: string
          created_at?: string
          dados_extras?: Json | null
          descricao?: string
          entidade_id?: string | null
          id?: string
          tipo?: string
          usuario_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cliente_atividades_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      cliente_feed_eventos: {
        Row: {
          cliente_id: string
          created_at: string
          dados: Json | null
          id: string
          referencia_id: string | null
          referencia_tipo: string | null
          tipo: string
          titulo: string
          usuario_nome: string | null
          visivel_cliente: boolean
        }
        ComputedFields: never
        Insert: {
          cliente_id: string
          created_at?: string
          dados?: Json | null
          id?: string
          referencia_id?: string | null
          referencia_tipo?: string | null
          tipo: string
          titulo: string
          usuario_nome?: string | null
          visivel_cliente?: boolean
        }
        Update: {
          cliente_id?: string
          created_at?: string
          dados?: Json | null
          id?: string
          referencia_id?: string | null
          referencia_tipo?: string | null
          tipo?: string
          titulo?: string
          usuario_nome?: string | null
          visivel_cliente?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "cliente_feed_eventos_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      clientes: {
        Row: {
          assessores: Json | null
          bairro: string | null
          cep: string | null
          cidade: string | null
          condominio: string | null
          cpf_cnpj: string | null
          created_at: string
          created_by: string | null
          datas_importantes: Json | null
          email: string | null
          endereco: string | null
          estado: string | null
          funcionarios_casa: Json | null
          id: string
          inscricao_estadual: string | null
          nome: string
          notas: string | null
          particularidades: string | null
          proprietarios: Json | null
          status: string
          telefone: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          assessores?: Json | null
          bairro?: string | null
          cep?: string | null
          cidade?: string | null
          condominio?: string | null
          cpf_cnpj?: string | null
          created_at?: string
          created_by?: string | null
          datas_importantes?: Json | null
          email?: string | null
          endereco?: string | null
          estado?: string | null
          funcionarios_casa?: Json | null
          id?: string
          inscricao_estadual?: string | null
          nome: string
          notas?: string | null
          particularidades?: string | null
          proprietarios?: Json | null
          status?: string
          telefone?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          assessores?: Json | null
          bairro?: string | null
          cep?: string | null
          cidade?: string | null
          condominio?: string | null
          cpf_cnpj?: string | null
          created_at?: string
          created_by?: string | null
          datas_importantes?: Json | null
          email?: string | null
          endereco?: string | null
          estado?: string | null
          funcionarios_casa?: Json | null
          id?: string
          inscricao_estadual?: string | null
          nome?: string
          notas?: string | null
          particularidades?: string | null
          proprietarios?: Json | null
          status?: string
          telefone?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      coeficientes_insumos: {
        Row: {
          adubo_por_unidade: number | null
          corda_por_unidade: number | null
          created_at: string | null
          criado_por: string | null
          id: string
          mo_por_unidade: number | null
          munck_por_unidade: number | null
          terra_por_unidade: number | null
          tipo_planta: string
          versao: number | null
          vigente: boolean | null
        }
        ComputedFields: never
        Insert: {
          adubo_por_unidade?: number | null
          corda_por_unidade?: number | null
          created_at?: string | null
          criado_por?: string | null
          id?: string
          mo_por_unidade?: number | null
          munck_por_unidade?: number | null
          terra_por_unidade?: number | null
          tipo_planta: string
          versao?: number | null
          vigente?: boolean | null
        }
        Update: {
          adubo_por_unidade?: number | null
          corda_por_unidade?: number | null
          created_at?: string | null
          criado_por?: string | null
          id?: string
          mo_por_unidade?: number | null
          munck_por_unidade?: number | null
          terra_por_unidade?: number | null
          tipo_planta?: string
          versao?: number | null
          vigente?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "coeficientes_insumos_criado_por_fkey"
            columns: ["criado_por"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coeficientes_insumos_criado_por_fkey"
            columns: ["criado_por"]
            isOneToOne: false
            referencedRelation: "colaboradores_basico"
            referencedColumns: ["id"]
          },
        ]
      }
      colaborador_avaliacoes: {
        Row: {
          autor_id: string | null
          autor_nome: string | null
          colaborador_id: string
          comentario: string
          created_at: string
          id: string
        }
        ComputedFields: never
        Insert: {
          autor_id?: string | null
          autor_nome?: string | null
          colaborador_id: string
          comentario: string
          created_at?: string
          id?: string
        }
        Update: {
          autor_id?: string | null
          autor_nome?: string | null
          colaborador_id?: string
          comentario?: string
          created_at?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "colaborador_avaliacoes_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "colaborador_avaliacoes_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores_basico"
            referencedColumns: ["id"]
          },
        ]
      }
      colaborador_documentos: {
        Row: {
          categoria: string | null
          colaborador_id: string
          created_at: string
          created_by: string | null
          descricao: string | null
          id: string
          nome_arquivo: string
          tipo_documento: string
          url: string
        }
        ComputedFields: never
        Insert: {
          categoria?: string | null
          colaborador_id: string
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          id?: string
          nome_arquivo: string
          tipo_documento?: string
          url: string
        }
        Update: {
          categoria?: string | null
          colaborador_id?: string
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          id?: string
          nome_arquivo?: string
          tipo_documento?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "colaborador_documentos_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "colaborador_documentos_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores_basico"
            referencedColumns: ["id"]
          },
        ]
      }
      colaborador_inativacoes: {
        Row: {
          colaborador_id: string
          created_at: string
          data_inativacao: string
          id: string
          motivo: string
          registrado_por: string | null
          registrado_por_nome: string | null
        }
        ComputedFields: never
        Insert: {
          colaborador_id: string
          created_at?: string
          data_inativacao?: string
          id?: string
          motivo: string
          registrado_por?: string | null
          registrado_por_nome?: string | null
        }
        Update: {
          colaborador_id?: string
          created_at?: string
          data_inativacao?: string
          id?: string
          motivo?: string
          registrado_por?: string | null
          registrado_por_nome?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "colaborador_inativacoes_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "colaborador_inativacoes_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores_basico"
            referencedColumns: ["id"]
          },
        ]
      }
      colaborador_liberacoes: {
        Row: {
          colaborador_id: string
          condominio_id: string
          created_at: string
          data_emissao: string | null
          data_validade: string | null
          documento_path: string | null
          id: string
          observacoes: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          colaborador_id: string
          condominio_id: string
          created_at?: string
          data_emissao?: string | null
          data_validade?: string | null
          documento_path?: string | null
          id?: string
          observacoes?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          colaborador_id?: string
          condominio_id?: string
          created_at?: string
          data_emissao?: string | null
          data_validade?: string | null
          documento_path?: string | null
          id?: string
          observacoes?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "colaborador_liberacoes_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "colaborador_liberacoes_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores_basico"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "colaborador_liberacoes_condominio_id_fkey"
            columns: ["condominio_id"]
            isOneToOne: false
            referencedRelation: "condominios"
            referencedColumns: ["id"]
          },
        ]
      }
      colaborador_maquinas: {
        Row: {
          colaborador_id: string
          created_at: string
          desde: string | null
          id: string
          maquina_id: string
          qualificacao: string | null
        }
        ComputedFields: never
        Insert: {
          colaborador_id: string
          created_at?: string
          desde?: string | null
          id?: string
          maquina_id: string
          qualificacao?: string | null
        }
        Update: {
          colaborador_id?: string
          created_at?: string
          desde?: string | null
          id?: string
          maquina_id?: string
          qualificacao?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "colaborador_maquinas_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "colaborador_maquinas_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores_basico"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "colaborador_maquinas_maquina_id_fkey"
            columns: ["maquina_id"]
            isOneToOne: false
            referencedRelation: "maquinas"
            referencedColumns: ["id"]
          },
        ]
      }
      colaboradores: {
        Row: {
          area: string | null
          area_id: string | null
          ativo: boolean
          cargo: string | null
          cep: string | null
          cidade: string | null
          cnh_validade: string | null
          cpf: string | null
          created_at: string
          created_by: string | null
          data_admissao: string | null
          data_nascimento: string | null
          data_registro: string | null
          email: string | null
          endereco: string | null
          estado: string | null
          foto_url: string | null
          id: string
          maquinas_ids: string[] | null
          nome: string
          nota_coordenacao: string | null
          nota_coordenacao_updated_at: string | null
          nota_coordenacao_updated_by: string | null
          observacoes: string | null
          pagar_pela_conta_id: string | null
          possui_cnh: boolean | null
          possui_conducao: boolean | null
          situacao_registro: string | null
          sub_equipe: string | null
          tamanho_calca: string | null
          tamanho_calcado: string | null
          tamanho_camiseta: string | null
          tamanho_luva: string | null
          telefone: string | null
          tipo_cnh: string | null
          tipo_conducao: string | null
          tipo_vinculo: string
          updated_at: string
          updated_by: string | null
          user_id: string | null
          username: string | null
        }
        ComputedFields: never
        Insert: {
          area?: string | null
          area_id?: string | null
          ativo?: boolean
          cargo?: string | null
          cep?: string | null
          cidade?: string | null
          cnh_validade?: string | null
          cpf?: string | null
          created_at?: string
          created_by?: string | null
          data_admissao?: string | null
          data_nascimento?: string | null
          data_registro?: string | null
          email?: string | null
          endereco?: string | null
          estado?: string | null
          foto_url?: string | null
          id?: string
          maquinas_ids?: string[] | null
          nome: string
          nota_coordenacao?: string | null
          nota_coordenacao_updated_at?: string | null
          nota_coordenacao_updated_by?: string | null
          observacoes?: string | null
          pagar_pela_conta_id?: string | null
          possui_cnh?: boolean | null
          possui_conducao?: boolean | null
          situacao_registro?: string | null
          sub_equipe?: string | null
          tamanho_calca?: string | null
          tamanho_calcado?: string | null
          tamanho_camiseta?: string | null
          tamanho_luva?: string | null
          telefone?: string | null
          tipo_cnh?: string | null
          tipo_conducao?: string | null
          tipo_vinculo?: string
          updated_at?: string
          updated_by?: string | null
          user_id?: string | null
          username?: string | null
        }
        Update: {
          area?: string | null
          area_id?: string | null
          ativo?: boolean
          cargo?: string | null
          cep?: string | null
          cidade?: string | null
          cnh_validade?: string | null
          cpf?: string | null
          created_at?: string
          created_by?: string | null
          data_admissao?: string | null
          data_nascimento?: string | null
          data_registro?: string | null
          email?: string | null
          endereco?: string | null
          estado?: string | null
          foto_url?: string | null
          id?: string
          maquinas_ids?: string[] | null
          nome?: string
          nota_coordenacao?: string | null
          nota_coordenacao_updated_at?: string | null
          nota_coordenacao_updated_by?: string | null
          observacoes?: string | null
          pagar_pela_conta_id?: string | null
          possui_cnh?: boolean | null
          possui_conducao?: boolean | null
          situacao_registro?: string | null
          sub_equipe?: string | null
          tamanho_calca?: string | null
          tamanho_calcado?: string | null
          tamanho_camiseta?: string | null
          tamanho_luva?: string | null
          telefone?: string | null
          tipo_cnh?: string | null
          tipo_conducao?: string | null
          tipo_vinculo?: string
          updated_at?: string
          updated_by?: string | null
          user_id?: string | null
          username?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "colaboradores_area_id_fkey"
            columns: ["area_id"]
            isOneToOne: false
            referencedRelation: "areas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "colaboradores_pagar_pela_conta_id_fkey"
            columns: ["pagar_pela_conta_id"]
            isOneToOne: false
            referencedRelation: "financeiro_contas"
            referencedColumns: ["id"]
          },
        ]
      }
      conciliacao_extratos: {
        Row: {
          arquivo_nome: string | null
          banco: string
          created_by: string | null
          data_extrato: string
          id: string
          processado_em: string | null
        }
        ComputedFields: never
        Insert: {
          arquivo_nome?: string | null
          banco: string
          created_by?: string | null
          data_extrato: string
          id?: string
          processado_em?: string | null
        }
        Update: {
          arquivo_nome?: string | null
          banco?: string
          created_by?: string | null
          data_extrato?: string
          id?: string
          processado_em?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "conciliacao_extratos_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conciliacao_extratos_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "colaboradores_basico"
            referencedColumns: ["id"]
          },
        ]
      }
      conciliacao_lancamentos: {
        Row: {
          chave_pix_raw: string | null
          cliente_id: string | null
          conta_raw: string | null
          created_at: string
          data_lancamento: string
          descricao: string | null
          extrato_id: string | null
          id: string
          remetente_raw: string | null
          status: string
          valor: number
        }
        ComputedFields: never
        Insert: {
          chave_pix_raw?: string | null
          cliente_id?: string | null
          conta_raw?: string | null
          created_at?: string
          data_lancamento: string
          descricao?: string | null
          extrato_id?: string | null
          id?: string
          remetente_raw?: string | null
          status?: string
          valor: number
        }
        Update: {
          chave_pix_raw?: string | null
          cliente_id?: string | null
          conta_raw?: string | null
          created_at?: string
          data_lancamento?: string
          descricao?: string | null
          extrato_id?: string | null
          id?: string
          remetente_raw?: string | null
          status?: string
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "conciliacao_lancamentos_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conciliacao_lancamentos_extrato_id_fkey"
            columns: ["extrato_id"]
            isOneToOne: false
            referencedRelation: "conciliacao_extratos"
            referencedColumns: ["id"]
          },
        ]
      }
      conciliacao_regras: {
        Row: {
          agencia: string | null
          chave_pix: string | null
          cliente_id: string | null
          conta: string | null
          created_at: string
          descricao_padrao: string | null
          id: string
          nome_remetente: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agencia?: string | null
          chave_pix?: string | null
          cliente_id?: string | null
          conta?: string | null
          created_at?: string
          descricao_padrao?: string | null
          id?: string
          nome_remetente?: string | null
          updated_at?: string
        }
        Update: {
          agencia?: string | null
          chave_pix?: string | null
          cliente_id?: string | null
          conta?: string | null
          created_at?: string
          descricao_padrao?: string | null
          id?: string
          nome_remetente?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "conciliacao_regras_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      condominios: {
        Row: {
          ativo: boolean
          contatos: NonNullable<Json>
          created_at: string
          horario_entrada: string | null
          horario_saida: string | null
          id: string
          nome: string
          observacoes: string | null
          regras_internas: string | null
          responsaveis_areas: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          contatos?: NonNullable<Json>
          created_at?: string
          horario_entrada?: string | null
          horario_saida?: string | null
          id?: string
          nome: string
          observacoes?: string | null
          regras_internas?: string | null
          responsaveis_areas?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          contatos?: NonNullable<Json>
          created_at?: string
          horario_entrada?: string | null
          horario_saida?: string | null
          id?: string
          nome?: string
          observacoes?: string | null
          regras_internas?: string | null
          responsaveis_areas?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      cotacao_disparos: {
        Row: {
          atendente_id: string | null
          atendente_nome: string | null
          canal: string
          created_at: string
          disparado_por: string | null
          disparado_por_nome: string | null
          fornecedor_id: string
          id: string
          itens_resumo: NonNullable<Json>
          mensagem: string
          metadata: NonNullable<Json>
          orcamento_id: string | null
          origem: string | null
        }
        ComputedFields: never
        Insert: {
          atendente_id?: string | null
          atendente_nome?: string | null
          canal?: string
          created_at?: string
          disparado_por?: string | null
          disparado_por_nome?: string | null
          fornecedor_id: string
          id?: string
          itens_resumo?: NonNullable<Json>
          mensagem: string
          metadata?: NonNullable<Json>
          orcamento_id?: string | null
          origem?: string | null
        }
        Update: {
          atendente_id?: string | null
          atendente_nome?: string | null
          canal?: string
          created_at?: string
          disparado_por?: string | null
          disparado_por_nome?: string | null
          fornecedor_id?: string
          id?: string
          itens_resumo?: NonNullable<Json>
          mensagem?: string
          metadata?: NonNullable<Json>
          orcamento_id?: string | null
          origem?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cotacao_disparos_atendente_id_fkey"
            columns: ["atendente_id"]
            isOneToOne: false
            referencedRelation: "fornecedor_atendentes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cotacao_disparos_fornecedor_id_fkey"
            columns: ["fornecedor_id"]
            isOneToOne: false
            referencedRelation: "fornecedores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cotacao_disparos_orcamento_id_fkey"
            columns: ["orcamento_id"]
            isOneToOne: false
            referencedRelation: "orcamentos"
            referencedColumns: ["id"]
          },
        ]
      }
      cotacao_ia_conversas: {
        Row: {
          aplicado_em: string | null
          atualizacoes_aplicadas: NonNullable<Json>
          atualizado_em: string
          criado_em: string
          criado_por: string | null
          criado_por_nome: string | null
          fornecedor_id: string | null
          id: string
          mensagens: NonNullable<Json>
          metadata: NonNullable<Json>
          orcamento_id: string | null
          propostas: NonNullable<Json>
          status: string
          total_atualizacoes: number
          total_mensagens: number
        }
        ComputedFields: never
        Insert: {
          aplicado_em?: string | null
          atualizacoes_aplicadas?: NonNullable<Json>
          atualizado_em?: string
          criado_em?: string
          criado_por?: string | null
          criado_por_nome?: string | null
          fornecedor_id?: string | null
          id?: string
          mensagens?: NonNullable<Json>
          metadata?: NonNullable<Json>
          orcamento_id?: string | null
          propostas?: NonNullable<Json>
          status?: string
          total_atualizacoes?: number
          total_mensagens?: number
        }
        Update: {
          aplicado_em?: string | null
          atualizacoes_aplicadas?: NonNullable<Json>
          atualizado_em?: string
          criado_em?: string
          criado_por?: string | null
          criado_por_nome?: string | null
          fornecedor_id?: string | null
          id?: string
          mensagens?: NonNullable<Json>
          metadata?: NonNullable<Json>
          orcamento_id?: string | null
          propostas?: NonNullable<Json>
          status?: string
          total_atualizacoes?: number
          total_mensagens?: number
        }
        Relationships: [
          {
            foreignKeyName: "cotacao_ia_conversas_fornecedor_id_fkey"
            columns: ["fornecedor_id"]
            isOneToOne: false
            referencedRelation: "fornecedores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cotacao_ia_conversas_orcamento_id_fkey"
            columns: ["orcamento_id"]
            isOneToOne: false
            referencedRelation: "orcamentos"
            referencedColumns: ["id"]
          },
        ]
      }
      cotacao_indisponibilidades: {
        Row: {
          created_at: string
          data_marcacao: string
          fornecedor_id: string
          id: string
          item_id: string
          item_tipo: string
          observacao: string | null
          registrado_por: string | null
          registrado_por_nome: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data_marcacao?: string
          fornecedor_id: string
          id?: string
          item_id: string
          item_tipo: string
          observacao?: string | null
          registrado_por?: string | null
          registrado_por_nome?: string | null
        }
        Update: {
          created_at?: string
          data_marcacao?: string
          fornecedor_id?: string
          id?: string
          item_id?: string
          item_tipo?: string
          observacao?: string | null
          registrado_por?: string | null
          registrado_por_nome?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cotacao_indisponibilidades_fornecedor_id_fkey"
            columns: ["fornecedor_id"]
            isOneToOne: false
            referencedRelation: "fornecedores"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_cards_deprecated: {
        Row: {
          cliente_id: string | null
          contato_cargo: string | null
          contato_email: string | null
          contato_nome: string | null
          contato_whatsapp: string | null
          created_at: string | null
          id: string
          observacoes: string | null
          prazo: string | null
          projeto_id: string | null
          responsavel_id: string | null
          status: string
          tipo: string
          titulo: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          cliente_id?: string | null
          contato_cargo?: string | null
          contato_email?: string | null
          contato_nome?: string | null
          contato_whatsapp?: string | null
          created_at?: string | null
          id?: string
          observacoes?: string | null
          prazo?: string | null
          projeto_id?: string | null
          responsavel_id?: string | null
          status?: string
          tipo: string
          titulo: string
          updated_at?: string | null
        }
        Update: {
          cliente_id?: string | null
          contato_cargo?: string | null
          contato_email?: string | null
          contato_nome?: string | null
          contato_whatsapp?: string | null
          created_at?: string | null
          id?: string
          observacoes?: string | null
          prazo?: string | null
          projeto_id?: string | null
          responsavel_id?: string | null
          status?: string
          tipo?: string
          titulo?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "crm_cards_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_cards_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_cards_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos_ultima_visita"
            referencedColumns: ["projeto_id"]
          },
          {
            foreignKeyName: "crm_cards_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_cards_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "colaboradores_basico"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_correcoes_ia: {
        Row: {
          colaborador_id: string | null
          contexto: string | null
          created_at: string | null
          id: string
          o_que_deveria_ter_feito: string
          o_que_fez: string
        }
        ComputedFields: never
        Insert: {
          colaborador_id?: string | null
          contexto?: string | null
          created_at?: string | null
          id?: string
          o_que_deveria_ter_feito: string
          o_que_fez: string
        }
        Update: {
          colaborador_id?: string | null
          contexto?: string | null
          created_at?: string | null
          id?: string
          o_que_deveria_ter_feito?: string
          o_que_fez?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_correcoes_ia_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_correcoes_ia_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores_basico"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_followups: {
        Row: {
          card_id: string
          created_at: string | null
          data_retorno: string
          dias_alerta: number
          id: string
          observacao: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          card_id: string
          created_at?: string | null
          data_retorno: string
          dias_alerta?: number
          id?: string
          observacao?: string | null
          status?: string
        }
        Update: {
          card_id?: string
          created_at?: string | null
          data_retorno?: string
          dias_alerta?: number
          id?: string
          observacao?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_followups_card_id_fkey"
            columns: ["card_id"]
            isOneToOne: false
            referencedRelation: "crm_cards_deprecated"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_historico: {
        Row: {
          card_id: string
          colaborador_id: string | null
          created_at: string | null
          descricao: string
          id: string
        }
        ComputedFields: never
        Insert: {
          card_id: string
          colaborador_id?: string | null
          created_at?: string | null
          descricao: string
          id?: string
        }
        Update: {
          card_id?: string
          colaborador_id?: string | null
          created_at?: string | null
          descricao?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_historico_card_id_fkey"
            columns: ["card_id"]
            isOneToOne: false
            referencedRelation: "crm_cards_deprecated"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_historico_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_historico_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores_basico"
            referencedColumns: ["id"]
          },
        ]
      }
      custos_equipe: {
        Row: {
          colaborador_id: string
          created_at: string
          created_by: string | null
          custo_dia_util: number | null
          data_vigencia: string
          id: string
          observacoes: string | null
          salario_mensal: number
        }
        ComputedFields: never
        Insert: {
          colaborador_id: string
          created_at?: string
          created_by?: string | null
          custo_dia_util?: never
          data_vigencia?: string
          id?: string
          observacoes?: string | null
          salario_mensal?: number
        }
        Update: {
          colaborador_id?: string
          created_at?: string
          created_by?: string | null
          custo_dia_util?: never
          data_vigencia?: string
          id?: string
          observacoes?: string | null
          salario_mensal?: number
        }
        Relationships: [
          {
            foreignKeyName: "custos_equipe_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "custos_equipe_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores_basico"
            referencedColumns: ["id"]
          },
        ]
      }
      dados_pagamento: {
        Row: {
          agencia: string | null
          apelido: string | null
          ativo: boolean
          atualizado_por: string | null
          banco: string | null
          chave_pix: string | null
          colaborador_id: string | null
          confirmado: boolean
          confirmado_em: string | null
          confirmado_por: string | null
          conta: string | null
          created_at: string
          criado_por: string | null
          documento_titular: string | null
          fornecedor_id: string | null
          id: string
          motivo_recusa: string | null
          principal: boolean
          recusado_em: string | null
          recusado_por: string | null
          tipo: string
          tipo_chave: string | null
          tipo_conta: string | null
          titular: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agencia?: string | null
          apelido?: string | null
          ativo?: boolean
          atualizado_por?: string | null
          banco?: string | null
          chave_pix?: string | null
          colaborador_id?: string | null
          confirmado?: boolean
          confirmado_em?: string | null
          confirmado_por?: string | null
          conta?: string | null
          created_at?: string
          criado_por?: string | null
          documento_titular?: string | null
          fornecedor_id?: string | null
          id?: string
          motivo_recusa?: string | null
          principal?: boolean
          recusado_em?: string | null
          recusado_por?: string | null
          tipo: string
          tipo_chave?: string | null
          tipo_conta?: string | null
          titular?: string | null
          updated_at?: string
        }
        Update: {
          agencia?: string | null
          apelido?: string | null
          ativo?: boolean
          atualizado_por?: string | null
          banco?: string | null
          chave_pix?: string | null
          colaborador_id?: string | null
          confirmado?: boolean
          confirmado_em?: string | null
          confirmado_por?: string | null
          conta?: string | null
          created_at?: string
          criado_por?: string | null
          documento_titular?: string | null
          fornecedor_id?: string | null
          id?: string
          motivo_recusa?: string | null
          principal?: boolean
          recusado_em?: string | null
          recusado_por?: string | null
          tipo?: string
          tipo_chave?: string | null
          tipo_conta?: string | null
          titular?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "dados_pagamento_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dados_pagamento_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores_basico"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dados_pagamento_fornecedor_id_fkey"
            columns: ["fornecedor_id"]
            isOneToOne: false
            referencedRelation: "fornecedores"
            referencedColumns: ["id"]
          },
        ]
      }
      demanda_dependencias: {
        Row: {
          created_at: string
          demanda_id: string
          depende_de_id: string
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          demanda_id: string
          depende_de_id: string
          id?: string
        }
        Update: {
          created_at?: string
          demanda_id?: string
          depende_de_id?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "demanda_dependencias_demanda_id_fkey"
            columns: ["demanda_id"]
            isOneToOne: false
            referencedRelation: "demandas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demanda_dependencias_depende_de_id_fkey"
            columns: ["depende_de_id"]
            isOneToOne: false
            referencedRelation: "demandas"
            referencedColumns: ["id"]
          },
        ]
      }
      demanda_etapas_historico: {
        Row: {
          created_at: string | null
          demanda_id: string | null
          etapa_de_id: string | null
          etapa_para_id: string | null
          id: string
          movido_por: string | null
          observacao: string | null
          tempo_na_etapa_dias: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          demanda_id?: string | null
          etapa_de_id?: string | null
          etapa_para_id?: string | null
          id?: string
          movido_por?: string | null
          observacao?: string | null
          tempo_na_etapa_dias?: number | null
        }
        Update: {
          created_at?: string | null
          demanda_id?: string | null
          etapa_de_id?: string | null
          etapa_para_id?: string | null
          id?: string
          movido_por?: string | null
          observacao?: string | null
          tempo_na_etapa_dias?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "demanda_etapas_historico_demanda_id_fkey"
            columns: ["demanda_id"]
            isOneToOne: false
            referencedRelation: "demandas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demanda_etapas_historico_etapa_de_id_fkey"
            columns: ["etapa_de_id"]
            isOneToOne: false
            referencedRelation: "pipelines_etapas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demanda_etapas_historico_etapa_para_id_fkey"
            columns: ["etapa_para_id"]
            isOneToOne: false
            referencedRelation: "pipelines_etapas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demanda_etapas_historico_movido_por_fkey"
            columns: ["movido_por"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demanda_etapas_historico_movido_por_fkey"
            columns: ["movido_por"]
            isOneToOne: false
            referencedRelation: "colaboradores_basico"
            referencedColumns: ["id"]
          },
        ]
      }
      demanda_responsaveis: {
        Row: {
          colaborador_id: string | null
          created_at: string | null
          demanda_id: string | null
          etapa_id: string | null
          id: string
          papel: string | null
        }
        ComputedFields: never
        Insert: {
          colaborador_id?: string | null
          created_at?: string | null
          demanda_id?: string | null
          etapa_id?: string | null
          id?: string
          papel?: string | null
        }
        Update: {
          colaborador_id?: string | null
          created_at?: string | null
          demanda_id?: string | null
          etapa_id?: string | null
          id?: string
          papel?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "demanda_responsaveis_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demanda_responsaveis_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores_basico"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demanda_responsaveis_demanda_id_fkey"
            columns: ["demanda_id"]
            isOneToOne: false
            referencedRelation: "demandas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demanda_responsaveis_etapa_id_fkey"
            columns: ["etapa_id"]
            isOneToOne: false
            referencedRelation: "pipelines_etapas"
            referencedColumns: ["id"]
          },
        ]
      }
      demandas: {
        Row: {
          arquivada: boolean | null
          cliente_id: string | null
          codigo: string | null
          created_at: string | null
          cronograma_fim: string | null
          cronograma_inicio: string | null
          data_entrada: string | null
          etapa_atual_id: string | null
          id: string
          lado: string | null
          local_id: string | null
          notas: string | null
          orcamento_id: string | null
          pipeline_id: string | null
          prazo_final: string | null
          prioridade: string | null
          projeto_id: string | null
          registro_origem_id: string | null
          responsavel_atual_id: string | null
          status_saida: string | null
          tipo: string
          titulo: string
          updated_at: string | null
          valor: number | null
        }
        ComputedFields: never
        Insert: {
          arquivada?: boolean | null
          cliente_id?: string | null
          codigo?: string | null
          created_at?: string | null
          cronograma_fim?: string | null
          cronograma_inicio?: string | null
          data_entrada?: string | null
          etapa_atual_id?: string | null
          id?: string
          lado?: string | null
          local_id?: string | null
          notas?: string | null
          orcamento_id?: string | null
          pipeline_id?: string | null
          prazo_final?: string | null
          prioridade?: string | null
          projeto_id?: string | null
          registro_origem_id?: string | null
          responsavel_atual_id?: string | null
          status_saida?: string | null
          tipo: string
          titulo: string
          updated_at?: string | null
          valor?: number | null
        }
        Update: {
          arquivada?: boolean | null
          cliente_id?: string | null
          codigo?: string | null
          created_at?: string | null
          cronograma_fim?: string | null
          cronograma_inicio?: string | null
          data_entrada?: string | null
          etapa_atual_id?: string | null
          id?: string
          lado?: string | null
          local_id?: string | null
          notas?: string | null
          orcamento_id?: string | null
          pipeline_id?: string | null
          prazo_final?: string | null
          prioridade?: string | null
          projeto_id?: string | null
          registro_origem_id?: string | null
          responsavel_atual_id?: string | null
          status_saida?: string | null
          tipo?: string
          titulo?: string
          updated_at?: string | null
          valor?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "demandas_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demandas_etapa_atual_id_fkey"
            columns: ["etapa_atual_id"]
            isOneToOne: false
            referencedRelation: "pipelines_etapas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demandas_local_id_fkey"
            columns: ["local_id"]
            isOneToOne: false
            referencedRelation: "locais_cliente"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demandas_orcamento_id_fkey"
            columns: ["orcamento_id"]
            isOneToOne: false
            referencedRelation: "orcamentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demandas_pipeline_id_fkey"
            columns: ["pipeline_id"]
            isOneToOne: false
            referencedRelation: "pipelines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demandas_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demandas_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos_ultima_visita"
            referencedColumns: ["projeto_id"]
          },
          {
            foreignKeyName: "demandas_registro_origem_id_fkey"
            columns: ["registro_origem_id"]
            isOneToOne: false
            referencedRelation: "registros"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demandas_responsavel_atual_id_fkey"
            columns: ["responsavel_atual_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demandas_responsavel_atual_id_fkey"
            columns: ["responsavel_atual_id"]
            isOneToOne: false
            referencedRelation: "colaboradores_basico"
            referencedColumns: ["id"]
          },
        ]
      }
      diarias: {
        Row: {
          cliente_id: string
          comentarios_jardim: string | null
          created_at: string
          created_by: string | null
          data_alerta: string | null
          data_visita: string
          equipe_presente_ids: string[] | null
          id: string
          observacoes_internas: string | null
          periodo: string
          status: string
          trecho_id: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          cliente_id: string
          comentarios_jardim?: string | null
          created_at?: string
          created_by?: string | null
          data_alerta?: string | null
          data_visita: string
          equipe_presente_ids?: string[] | null
          id?: string
          observacoes_internas?: string | null
          periodo?: string
          status?: string
          trecho_id?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          cliente_id?: string
          comentarios_jardim?: string | null
          created_at?: string
          created_by?: string | null
          data_alerta?: string | null
          data_visita?: string
          equipe_presente_ids?: string[] | null
          id?: string
          observacoes_internas?: string | null
          periodo?: string
          status?: string
          trecho_id?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "diarias_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "diarias_trecho_id_fkey"
            columns: ["trecho_id"]
            isOneToOne: false
            referencedRelation: "trechos"
            referencedColumns: ["id"]
          },
        ]
      }
      diario_alertas: {
        Row: {
          cliente_id: string
          created_at: string
          descricao: string
          id: string
          projeto_id: string
          resolvido: boolean
          resolvido_em: string | null
          resolvido_por_nome: string | null
          visita_id: string
        }
        ComputedFields: never
        Insert: {
          cliente_id: string
          created_at?: string
          descricao: string
          id?: string
          projeto_id: string
          resolvido?: boolean
          resolvido_em?: string | null
          resolvido_por_nome?: string | null
          visita_id: string
        }
        Update: {
          cliente_id?: string
          created_at?: string
          descricao?: string
          id?: string
          projeto_id?: string
          resolvido?: boolean
          resolvido_em?: string | null
          resolvido_por_nome?: string | null
          visita_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "diario_alertas_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "diario_alertas_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "diario_alertas_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos_ultima_visita"
            referencedColumns: ["projeto_id"]
          },
          {
            foreignKeyName: "diario_alertas_visita_id_fkey"
            columns: ["visita_id"]
            isOneToOne: false
            referencedRelation: "diario_visitas"
            referencedColumns: ["id"]
          },
        ]
      }
      diario_areas: {
        Row: {
          created_at: string
          houve_melhora: boolean
          id: string
          nome_area: string
          projeto_id: string
          relato: string | null
          servicos: string[] | null
          status_anterior: string | null
          status_area: string | null
          visita_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          houve_melhora?: boolean
          id?: string
          nome_area: string
          projeto_id: string
          relato?: string | null
          servicos?: string[] | null
          status_anterior?: string | null
          status_area?: string | null
          visita_id: string
        }
        Update: {
          created_at?: string
          houve_melhora?: boolean
          id?: string
          nome_area?: string
          projeto_id?: string
          relato?: string | null
          servicos?: string[] | null
          status_anterior?: string | null
          status_area?: string | null
          visita_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "diario_areas_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "diario_areas_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos_ultima_visita"
            referencedColumns: ["projeto_id"]
          },
          {
            foreignKeyName: "diario_areas_visita_id_fkey"
            columns: ["visita_id"]
            isOneToOne: false
            referencedRelation: "diario_visitas"
            referencedColumns: ["id"]
          },
        ]
      }
      diario_entregas: {
        Row: {
          cliente_id: string | null
          created_at: string
          data_entrega: string
          descricao: string
          hora_entrega: string | null
          id: string
          itens: Json | null
          observacoes: string | null
          projeto_id: string | null
          recebido_por: string | null
          registrado_por_nome: string | null
          tipo_entrega: string | null
        }
        ComputedFields: never
        Insert: {
          cliente_id?: string | null
          created_at?: string
          data_entrega: string
          descricao: string
          hora_entrega?: string | null
          id?: string
          itens?: Json | null
          observacoes?: string | null
          projeto_id?: string | null
          recebido_por?: string | null
          registrado_por_nome?: string | null
          tipo_entrega?: string | null
        }
        Update: {
          cliente_id?: string | null
          created_at?: string
          data_entrega?: string
          descricao?: string
          hora_entrega?: string | null
          id?: string
          itens?: Json | null
          observacoes?: string | null
          projeto_id?: string | null
          recebido_por?: string | null
          registrado_por_nome?: string | null
          tipo_entrega?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "diario_entregas_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "diario_entregas_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "diario_entregas_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos_ultima_visita"
            referencedColumns: ["projeto_id"]
          },
        ]
      }
      diario_equipe_area: {
        Row: {
          area_id: string
          colaborador_id: string | null
          colaborador_nome: string
          created_at: string
          descricao_atividade: string | null
          funcao: string | null
          id: string
          visita_id: string
        }
        ComputedFields: never
        Insert: {
          area_id: string
          colaborador_id?: string | null
          colaborador_nome: string
          created_at?: string
          descricao_atividade?: string | null
          funcao?: string | null
          id?: string
          visita_id: string
        }
        Update: {
          area_id?: string
          colaborador_id?: string | null
          colaborador_nome?: string
          created_at?: string
          descricao_atividade?: string | null
          funcao?: string | null
          id?: string
          visita_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "diario_equipe_area_area_id_fkey"
            columns: ["area_id"]
            isOneToOne: false
            referencedRelation: "diario_areas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "diario_equipe_area_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "diario_equipe_area_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores_basico"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "diario_equipe_area_visita_id_fkey"
            columns: ["visita_id"]
            isOneToOne: false
            referencedRelation: "diario_visitas"
            referencedColumns: ["id"]
          },
        ]
      }
      diario_insumos_area: {
        Row: {
          area_id: string
          created_at: string
          id: string
          insumo_id: string | null
          insumo_nome: string
          quantidade: string | null
          unidade: string | null
          visita_id: string
        }
        ComputedFields: never
        Insert: {
          area_id: string
          created_at?: string
          id?: string
          insumo_id?: string | null
          insumo_nome: string
          quantidade?: string | null
          unidade?: string | null
          visita_id: string
        }
        Update: {
          area_id?: string
          created_at?: string
          id?: string
          insumo_id?: string | null
          insumo_nome?: string
          quantidade?: string | null
          unidade?: string | null
          visita_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "diario_insumos_area_area_id_fkey"
            columns: ["area_id"]
            isOneToOne: false
            referencedRelation: "diario_areas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "diario_insumos_area_insumo_id_fkey"
            columns: ["insumo_id"]
            isOneToOne: false
            referencedRelation: "insumos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "diario_insumos_area_visita_id_fkey"
            columns: ["visita_id"]
            isOneToOne: false
            referencedRelation: "diario_visitas"
            referencedColumns: ["id"]
          },
        ]
      }
      diario_maquinas_area: {
        Row: {
          area_id: string
          created_at: string
          id: string
          maquina_id: string | null
          maquina_nome: string
          visita_id: string
        }
        ComputedFields: never
        Insert: {
          area_id: string
          created_at?: string
          id?: string
          maquina_id?: string | null
          maquina_nome: string
          visita_id: string
        }
        Update: {
          area_id?: string
          created_at?: string
          id?: string
          maquina_id?: string | null
          maquina_nome?: string
          visita_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "diario_maquinas_area_area_id_fkey"
            columns: ["area_id"]
            isOneToOne: false
            referencedRelation: "diario_areas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "diario_maquinas_area_maquina_id_fkey"
            columns: ["maquina_id"]
            isOneToOne: false
            referencedRelation: "maquinas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "diario_maquinas_area_visita_id_fkey"
            columns: ["visita_id"]
            isOneToOne: false
            referencedRelation: "diario_visitas"
            referencedColumns: ["id"]
          },
        ]
      }
      diario_midia: {
        Row: {
          area_id: string | null
          created_at: string
          descricao: string | null
          id: string
          thumbnail_url: string | null
          tipo: string | null
          url: string
          visita_id: string
        }
        ComputedFields: never
        Insert: {
          area_id?: string | null
          created_at?: string
          descricao?: string | null
          id?: string
          thumbnail_url?: string | null
          tipo?: string | null
          url: string
          visita_id: string
        }
        Update: {
          area_id?: string | null
          created_at?: string
          descricao?: string | null
          id?: string
          thumbnail_url?: string | null
          tipo?: string | null
          url?: string
          visita_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "diario_midia_area_id_fkey"
            columns: ["area_id"]
            isOneToOne: false
            referencedRelation: "diario_areas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "diario_midia_visita_id_fkey"
            columns: ["visita_id"]
            isOneToOne: false
            referencedRelation: "diario_visitas"
            referencedColumns: ["id"]
          },
        ]
      }
      diario_visitas: {
        Row: {
          cliente_id: string
          created_at: string
          data_visita: string
          hora_fim: string | null
          hora_inicio: string | null
          id: string
          observacoes_internas: string | null
          periodo: string | null
          projeto_id: string
          registrado_por_nome: string | null
          status_geral: string | null
        }
        ComputedFields: never
        Insert: {
          cliente_id: string
          created_at?: string
          data_visita: string
          hora_fim?: string | null
          hora_inicio?: string | null
          id?: string
          observacoes_internas?: string | null
          periodo?: string | null
          projeto_id: string
          registrado_por_nome?: string | null
          status_geral?: string | null
        }
        Update: {
          cliente_id?: string
          created_at?: string
          data_visita?: string
          hora_fim?: string | null
          hora_inicio?: string | null
          id?: string
          observacoes_internas?: string | null
          periodo?: string | null
          projeto_id?: string
          registrado_por_nome?: string | null
          status_geral?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "diario_visitas_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "diario_visitas_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "diario_visitas_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos_ultima_visita"
            referencedColumns: ["projeto_id"]
          },
        ]
      }
      entregas_colaborador: {
        Row: {
          colaborador_id: string
          created_at: string
          data_entrega: string
          id: string
          insumo_id: string
          observacao: string | null
          quantidade: number
        }
        ComputedFields: never
        Insert: {
          colaborador_id: string
          created_at?: string
          data_entrega?: string
          id?: string
          insumo_id: string
          observacao?: string | null
          quantidade?: number
        }
        Update: {
          colaborador_id?: string
          created_at?: string
          data_entrega?: string
          id?: string
          insumo_id?: string
          observacao?: string | null
          quantidade?: number
        }
        Relationships: [
          {
            foreignKeyName: "entregas_colaborador_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "entregas_colaborador_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores_basico"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "entregas_colaborador_insumo_id_fkey"
            columns: ["insumo_id"]
            isOneToOne: false
            referencedRelation: "insumos"
            referencedColumns: ["id"]
          },
        ]
      }
      escala_alocacoes: {
        Row: {
          colaborador_id: string
          created_at: string
          data: string
          diaria_id: string | null
          id: string
          lider_id: string | null
          local_id: string | null
          observacoes: string | null
          projeto_id: string | null
          status: string
          tipo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          colaborador_id: string
          created_at?: string
          data: string
          diaria_id?: string | null
          id?: string
          lider_id?: string | null
          local_id?: string | null
          observacoes?: string | null
          projeto_id?: string | null
          status?: string
          tipo?: string
          updated_at?: string
        }
        Update: {
          colaborador_id?: string
          created_at?: string
          data?: string
          diaria_id?: string | null
          id?: string
          lider_id?: string | null
          local_id?: string | null
          observacoes?: string | null
          projeto_id?: string | null
          status?: string
          tipo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "escala_alocacoes_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "escala_alocacoes_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores_basico"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "escala_alocacoes_diaria_id_fkey"
            columns: ["diaria_id"]
            isOneToOne: false
            referencedRelation: "diarias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "escala_alocacoes_lider_id_fkey"
            columns: ["lider_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "escala_alocacoes_lider_id_fkey"
            columns: ["lider_id"]
            isOneToOne: false
            referencedRelation: "colaboradores_basico"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "escala_alocacoes_local_id_fkey"
            columns: ["local_id"]
            isOneToOne: false
            referencedRelation: "locais_cliente"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "escala_alocacoes_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "escala_alocacoes_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos_ultima_visita"
            referencedColumns: ["projeto_id"]
          },
        ]
      }
      estoque_movimentacoes: {
        Row: {
          created_at: string
          fornecedor_id: string | null
          id: string
          item_id: string
          item_tipo: string
          observacoes: string | null
          origem: string
          preco_unitario: number | null
          quantidade: number
          referencia_id: string | null
          registrado_por_nome: string | null
          tipo_movimento: string
          valor_total: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          fornecedor_id?: string | null
          id?: string
          item_id: string
          item_tipo: string
          observacoes?: string | null
          origem?: string
          preco_unitario?: number | null
          quantidade: number
          referencia_id?: string | null
          registrado_por_nome?: string | null
          tipo_movimento: string
          valor_total?: never
        }
        Update: {
          created_at?: string
          fornecedor_id?: string | null
          id?: string
          item_id?: string
          item_tipo?: string
          observacoes?: string | null
          origem?: string
          preco_unitario?: number | null
          quantidade?: number
          referencia_id?: string | null
          registrado_por_nome?: string | null
          tipo_movimento?: string
          valor_total?: never
        }
        Relationships: [
          {
            foreignKeyName: "estoque_movimentacoes_fornecedor_id_fkey"
            columns: ["fornecedor_id"]
            isOneToOne: false
            referencedRelation: "fornecedores"
            referencedColumns: ["id"]
          },
        ]
      }
      financeiro_categorias: {
        Row: {
          ativo: boolean
          created_at: string
          criada_por: string | null
          entra_no_resultado: boolean
          grupo: string
          id: string
          mesclada_em_id: string | null
          nome: string
          ordem: number
          status: string
          tipo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          criada_por?: string | null
          entra_no_resultado?: boolean
          grupo: string
          id?: string
          mesclada_em_id?: string | null
          nome: string
          ordem?: number
          status?: string
          tipo: string
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          criada_por?: string | null
          entra_no_resultado?: boolean
          grupo?: string
          id?: string
          mesclada_em_id?: string | null
          nome?: string
          ordem?: number
          status?: string
          tipo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "financeiro_categorias_mesclada_em_id_fkey"
            columns: ["mesclada_em_id"]
            isOneToOne: false
            referencedRelation: "financeiro_categorias"
            referencedColumns: ["id"]
          },
        ]
      }
      financeiro_contas: {
        Row: {
          agencia: string | null
          ativo: boolean
          banco: string | null
          chave_pix: string | null
          created_at: string
          data_saldo_inicial: string
          documento_titular: string | null
          empresa: string | null
          id: string
          nome: string
          numero: string | null
          ordem: number
          saldo_inicial: number
          tipo_chave: string | null
          titular: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agencia?: string | null
          ativo?: boolean
          banco?: string | null
          chave_pix?: string | null
          created_at?: string
          data_saldo_inicial?: string
          documento_titular?: string | null
          empresa?: string | null
          id?: string
          nome: string
          numero?: string | null
          ordem?: number
          saldo_inicial?: number
          tipo_chave?: string | null
          titular: string
          updated_at?: string
        }
        Update: {
          agencia?: string | null
          ativo?: boolean
          banco?: string | null
          chave_pix?: string | null
          created_at?: string
          data_saldo_inicial?: string
          documento_titular?: string | null
          empresa?: string | null
          id?: string
          nome?: string
          numero?: string | null
          ordem?: number
          saldo_inicial?: number
          tipo_chave?: string | null
          titular?: string
          updated_at?: string
        }
        Relationships: []
      }
      financeiro_movimentacoes: {
        Row: {
          area_id: string | null
          atualizado_por: string | null
          baixa_origem_id: string | null
          categoria: string | null
          categoria_id: string | null
          cliente_id: string | null
          codigo_barras: string | null
          colaborador_id: string | null
          comprovante_path: string | null
          conta_id: string | null
          created_at: string
          criado_por: string | null
          dados_pagamento_id: string | null
          data_movimentacao: string
          data_pagamento: string | null
          data_vencimento: string | null
          descricao: string
          destino_pagamento_snapshot: Json | null
          documento: string | null
          documento_path: string | null
          estoque_movimentacao_id: string | null
          forma_pagamento: string | null
          fornecedor_id: string | null
          id: string
          id_externo: string | null
          numero_documento: string | null
          observacoes: string | null
          origem: string
          parcela_id: string | null
          parcela_numero: number | null
          parcela_total: number | null
          projeto_id: string | null
          recorrencia_id: string | null
          registrado_por_nome: string | null
          revisar: boolean
          status: string
          tipo: string
          transferencia_id: string | null
          updated_at: string
          valor: number
          fin2_destino: {
            agencia: string | null
            apelido: string | null
            ativo: boolean
            atualizado_por: string | null
            banco: string | null
            chave_pix: string | null
            colaborador_id: string | null
            confirmado: boolean
            confirmado_em: string | null
            confirmado_por: string | null
            conta: string | null
            created_at: string
            criado_por: string | null
            documento_titular: string | null
            fornecedor_id: string | null
            id: string
            motivo_recusa: string | null
            principal: boolean
            recusado_em: string | null
            recusado_por: string | null
            tipo: string
            tipo_chave: string | null
            tipo_conta: string | null
            titular: string | null
            updated_at: string
          } | null
        }
        ComputedFields: "fin2_destino"
        Insert: {
          area_id?: string | null
          atualizado_por?: string | null
          baixa_origem_id?: string | null
          categoria?: string | null
          categoria_id?: string | null
          cliente_id?: string | null
          codigo_barras?: string | null
          colaborador_id?: string | null
          comprovante_path?: string | null
          conta_id?: string | null
          created_at?: string
          criado_por?: string | null
          dados_pagamento_id?: string | null
          data_movimentacao?: string
          data_pagamento?: string | null
          data_vencimento?: string | null
          descricao: string
          destino_pagamento_snapshot?: Json | null
          documento?: string | null
          documento_path?: string | null
          estoque_movimentacao_id?: string | null
          forma_pagamento?: string | null
          fornecedor_id?: string | null
          id?: string
          id_externo?: string | null
          numero_documento?: string | null
          observacoes?: string | null
          origem?: string
          parcela_id?: string | null
          parcela_numero?: number | null
          parcela_total?: number | null
          projeto_id?: string | null
          recorrencia_id?: string | null
          registrado_por_nome?: string | null
          revisar?: boolean
          status?: string
          tipo: string
          transferencia_id?: string | null
          updated_at?: string
          valor: number
        }
        Update: {
          area_id?: string | null
          atualizado_por?: string | null
          baixa_origem_id?: string | null
          categoria?: string | null
          categoria_id?: string | null
          cliente_id?: string | null
          codigo_barras?: string | null
          colaborador_id?: string | null
          comprovante_path?: string | null
          conta_id?: string | null
          created_at?: string
          criado_por?: string | null
          dados_pagamento_id?: string | null
          data_movimentacao?: string
          data_pagamento?: string | null
          data_vencimento?: string | null
          descricao?: string
          destino_pagamento_snapshot?: Json | null
          documento?: string | null
          documento_path?: string | null
          estoque_movimentacao_id?: string | null
          forma_pagamento?: string | null
          fornecedor_id?: string | null
          id?: string
          id_externo?: string | null
          numero_documento?: string | null
          observacoes?: string | null
          origem?: string
          parcela_id?: string | null
          parcela_numero?: number | null
          parcela_total?: number | null
          projeto_id?: string | null
          recorrencia_id?: string | null
          registrado_por_nome?: string | null
          revisar?: boolean
          status?: string
          tipo?: string
          transferencia_id?: string | null
          updated_at?: string
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "financeiro_movimentacoes_area_id_fkey"
            columns: ["area_id"]
            isOneToOne: false
            referencedRelation: "areas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financeiro_movimentacoes_baixa_origem_id_fkey"
            columns: ["baixa_origem_id"]
            isOneToOne: false
            referencedRelation: "financeiro_movimentacoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financeiro_movimentacoes_categoria_id_fkey"
            columns: ["categoria_id"]
            isOneToOne: false
            referencedRelation: "financeiro_categorias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financeiro_movimentacoes_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financeiro_movimentacoes_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financeiro_movimentacoes_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores_basico"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financeiro_movimentacoes_conta_id_fkey"
            columns: ["conta_id"]
            isOneToOne: false
            referencedRelation: "financeiro_contas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financeiro_movimentacoes_dados_pagamento_id_fkey"
            columns: ["dados_pagamento_id"]
            isOneToOne: false
            referencedRelation: "dados_pagamento"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financeiro_movimentacoes_estoque_movimentacao_id_fkey"
            columns: ["estoque_movimentacao_id"]
            isOneToOne: false
            referencedRelation: "estoque_movimentacoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financeiro_movimentacoes_fornecedor_id_fkey"
            columns: ["fornecedor_id"]
            isOneToOne: false
            referencedRelation: "fornecedores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financeiro_movimentacoes_parcela_id_fkey"
            columns: ["parcela_id"]
            isOneToOne: false
            referencedRelation: "financeiro_parcelas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financeiro_movimentacoes_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financeiro_movimentacoes_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos_ultima_visita"
            referencedColumns: ["projeto_id"]
          },
        ]
      }
      financeiro_parcelas: {
        Row: {
          cliente_id: string
          created_at: string
          data_nf: string | null
          data_pagamento: string | null
          data_vencimento: string | null
          forma_pagamento: string | null
          id: string
          movimentacao_id: string | null
          numero_nf: string | null
          numero_parcela: number
          observacoes: string | null
          projeto_id: string
          renovacao_alertada: boolean
          status: string
          tipo: string
          updated_at: string
          valor: number
          valor_recebido: number | null
        }
        ComputedFields: never
        Insert: {
          cliente_id: string
          created_at?: string
          data_nf?: string | null
          data_pagamento?: string | null
          data_vencimento?: string | null
          forma_pagamento?: string | null
          id?: string
          movimentacao_id?: string | null
          numero_nf?: string | null
          numero_parcela?: number
          observacoes?: string | null
          projeto_id: string
          renovacao_alertada?: boolean
          status?: string
          tipo?: string
          updated_at?: string
          valor?: number
          valor_recebido?: number | null
        }
        Update: {
          cliente_id?: string
          created_at?: string
          data_nf?: string | null
          data_pagamento?: string | null
          data_vencimento?: string | null
          forma_pagamento?: string | null
          id?: string
          movimentacao_id?: string | null
          numero_nf?: string | null
          numero_parcela?: number
          observacoes?: string | null
          projeto_id?: string
          renovacao_alertada?: boolean
          status?: string
          tipo?: string
          updated_at?: string
          valor?: number
          valor_recebido?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "financeiro_parcelas_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financeiro_parcelas_movimentacao_id_fkey"
            columns: ["movimentacao_id"]
            isOneToOne: false
            referencedRelation: "financeiro_movimentacoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financeiro_parcelas_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financeiro_parcelas_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos_ultima_visita"
            referencedColumns: ["projeto_id"]
          },
        ]
      }
      form_drafts: {
        Row: {
          client_id: string | null
          created_at: string
          data: NonNullable<Json>
          form_key: string
          schema_version: number
          scope_key: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          client_id?: string | null
          created_at?: string
          data: NonNullable<Json>
          form_key: string
          schema_version?: number
          scope_key?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          client_id?: string | null
          created_at?: string
          data?: NonNullable<Json>
          form_key?: string
          schema_version?: number
          scope_key?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      fornecedor_atendentes: {
        Row: {
          ativo: boolean
          created_at: string
          created_by: string | null
          email: string | null
          fornecedor_id: string
          funcao: string | null
          id: string
          nome: string
          observacoes: string | null
          telefone: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          created_by?: string | null
          email?: string | null
          fornecedor_id: string
          funcao?: string | null
          id?: string
          nome: string
          observacoes?: string | null
          telefone?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          ativo?: boolean
          created_at?: string
          created_by?: string | null
          email?: string | null
          fornecedor_id?: string
          funcao?: string | null
          id?: string
          nome?: string
          observacoes?: string | null
          telefone?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fornecedor_atendentes_fornecedor_id_fkey"
            columns: ["fornecedor_id"]
            isOneToOne: false
            referencedRelation: "fornecedores"
            referencedColumns: ["id"]
          },
        ]
      }
      fornecedor_avaliacoes: {
        Row: {
          comentario: string | null
          created_at: string
          criado_por: string | null
          fornecedor_id: string
          id: string
          item_id: string
          item_tipo: string
          nota: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          comentario?: string | null
          created_at?: string
          criado_por?: string | null
          fornecedor_id: string
          id?: string
          item_id: string
          item_tipo: string
          nota: number
          updated_at?: string
        }
        Update: {
          comentario?: string | null
          created_at?: string
          criado_por?: string | null
          fornecedor_id?: string
          id?: string
          item_id?: string
          item_tipo?: string
          nota?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fornecedor_avaliacoes_criado_por_fkey"
            columns: ["criado_por"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fornecedor_avaliacoes_criado_por_fkey"
            columns: ["criado_por"]
            isOneToOne: false
            referencedRelation: "colaboradores_basico"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fornecedor_avaliacoes_fornecedor_id_fkey"
            columns: ["fornecedor_id"]
            isOneToOne: false
            referencedRelation: "fornecedores"
            referencedColumns: ["id"]
          },
        ]
      }
      fornecedores: {
        Row: {
          categoria_fornecedor: string | null
          cidade: string | null
          cnpj: string | null
          created_at: string
          created_by: string | null
          email: string | null
          endereco: string | null
          estado: string | null
          fundido_em: string | null
          id: string
          mercado: string | null
          nome: string
          nome_alternativo: string | null
          observacoes: string | null
          status: string
          telefone: string | null
          updated_at: string
          updated_by: string | null
          whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          categoria_fornecedor?: string | null
          cidade?: string | null
          cnpj?: string | null
          created_at?: string
          created_by?: string | null
          email?: string | null
          endereco?: string | null
          estado?: string | null
          fundido_em?: string | null
          id?: string
          mercado?: string | null
          nome: string
          nome_alternativo?: string | null
          observacoes?: string | null
          status?: string
          telefone?: string | null
          updated_at?: string
          updated_by?: string | null
          whatsapp?: string | null
        }
        Update: {
          categoria_fornecedor?: string | null
          cidade?: string | null
          cnpj?: string | null
          created_at?: string
          created_by?: string | null
          email?: string | null
          endereco?: string | null
          estado?: string | null
          fundido_em?: string | null
          id?: string
          mercado?: string | null
          nome?: string
          nome_alternativo?: string | null
          observacoes?: string | null
          status?: string
          telefone?: string | null
          updated_at?: string
          updated_by?: string | null
          whatsapp?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fornecedores_fundido_em_fkey"
            columns: ["fundido_em"]
            isOneToOne: false
            referencedRelation: "fornecedores"
            referencedColumns: ["id"]
          },
        ]
      }
      fornecedores_merge_log: {
        Row: {
          contadores: NonNullable<Json>
          dados_anteriores: NonNullable<Json>
          duplicado_id: string
          duplicado_nome: string
          executado_em: string
          executado_por: string | null
          executado_por_nome: string | null
          id: string
          principal_id: string
        }
        ComputedFields: never
        Insert: {
          contadores?: NonNullable<Json>
          dados_anteriores: NonNullable<Json>
          duplicado_id: string
          duplicado_nome: string
          executado_em?: string
          executado_por?: string | null
          executado_por_nome?: string | null
          id?: string
          principal_id: string
        }
        Update: {
          contadores?: NonNullable<Json>
          dados_anteriores?: NonNullable<Json>
          duplicado_id?: string
          duplicado_nome?: string
          executado_em?: string
          executado_por?: string | null
          executado_por_nome?: string | null
          id?: string
          principal_id?: string
        }
        Relationships: []
      }
      historico_precos: {
        Row: {
          criado_em: string | null
          data_orcamento: string
          fornecedor_id: string | null
          id: string
          item_id: string
          item_tipo: string
          observacoes: string | null
          porte: string | null
          preco: number
          registrado_por: string | null
          unidade: string | null
        }
        ComputedFields: never
        Insert: {
          criado_em?: string | null
          data_orcamento: string
          fornecedor_id?: string | null
          id?: string
          item_id: string
          item_tipo: string
          observacoes?: string | null
          porte?: string | null
          preco: number
          registrado_por?: string | null
          unidade?: string | null
        }
        Update: {
          criado_em?: string | null
          data_orcamento?: string
          fornecedor_id?: string | null
          id?: string
          item_id?: string
          item_tipo?: string
          observacoes?: string | null
          porte?: string | null
          preco?: number
          registrado_por?: string | null
          unidade?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "historico_precos_fornecedor_id_fkey"
            columns: ["fornecedor_id"]
            isOneToOne: false
            referencedRelation: "fornecedores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "historico_precos_registrado_por_fkey"
            columns: ["registrado_por"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "historico_precos_registrado_por_fkey"
            columns: ["registrado_por"]
            isOneToOne: false
            referencedRelation: "colaboradores_basico"
            referencedColumns: ["id"]
          },
        ]
      }
      historico_precos_fornecedor: {
        Row: {
          created_at: string | null
          data_cotacao: string
          fornecedor_id: string | null
          id: string
          planta_id: string | null
          porte: string | null
          preco: number
          projeto_id: string | null
          unidade: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          data_cotacao: string
          fornecedor_id?: string | null
          id?: string
          planta_id?: string | null
          porte?: string | null
          preco: number
          projeto_id?: string | null
          unidade?: string | null
        }
        Update: {
          created_at?: string | null
          data_cotacao?: string
          fornecedor_id?: string | null
          id?: string
          planta_id?: string | null
          porte?: string | null
          preco?: number
          projeto_id?: string | null
          unidade?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "historico_precos_fornecedor_fornecedor_id_fkey"
            columns: ["fornecedor_id"]
            isOneToOne: false
            referencedRelation: "fornecedores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "historico_precos_fornecedor_planta_id_fkey"
            columns: ["planta_id"]
            isOneToOne: false
            referencedRelation: "plantas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "historico_precos_fornecedor_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "orcamentos"
            referencedColumns: ["id"]
          },
        ]
      }
      historico_salarios: {
        Row: {
          colaborador_id: string
          data_alteracao: string
          id: string
          observacao: string | null
          salario_anterior: number | null
          salario_novo: number
          usuario_id: string | null
        }
        ComputedFields: never
        Insert: {
          colaborador_id: string
          data_alteracao?: string
          id?: string
          observacao?: string | null
          salario_anterior?: number | null
          salario_novo: number
          usuario_id?: string | null
        }
        Update: {
          colaborador_id?: string
          data_alteracao?: string
          id?: string
          observacao?: string | null
          salario_anterior?: number | null
          salario_novo?: number
          usuario_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "historico_salarios_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "historico_salarios_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores_basico"
            referencedColumns: ["id"]
          },
        ]
      }
      insumo_unidades: {
        Row: {
          created_at: string
          created_by: string | null
          descricao: string | null
          fator_para_padrao: number | null
          id: string
          insumo_id: string
          is_padrao: boolean
          ordem: number
          unidade: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          fator_para_padrao?: number | null
          id?: string
          insumo_id: string
          is_padrao?: boolean
          ordem?: number
          unidade: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          fator_para_padrao?: number | null
          id?: string
          insumo_id?: string
          is_padrao?: boolean
          ordem?: number
          unidade?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "insumo_unidades_insumo_id_fkey"
            columns: ["insumo_id"]
            isOneToOne: false
            referencedRelation: "insumos"
            referencedColumns: ["id"]
          },
        ]
      }
      insumos: {
        Row: {
          ativo: boolean
          base_ordem: number | null
          categoria: string | null
          created_at: string
          created_by: string | null
          descricao_produto: string | null
          fornecedor_id: string | null
          fundido_em: string | null
          id: string
          is_base: boolean
          nome: string
          observacoes: string | null
          preco_unitario: number | null
          tipo_produto: string
          ultima_compra: string | null
          unidade: string | null
          updated_at: string | null
          updated_by: string | null
          volume_apresentacao: string | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          base_ordem?: number | null
          categoria?: string | null
          created_at?: string
          created_by?: string | null
          descricao_produto?: string | null
          fornecedor_id?: string | null
          fundido_em?: string | null
          id?: string
          is_base?: boolean
          nome: string
          observacoes?: string | null
          preco_unitario?: number | null
          tipo_produto?: string
          ultima_compra?: string | null
          unidade?: string | null
          updated_at?: string | null
          updated_by?: string | null
          volume_apresentacao?: string | null
        }
        Update: {
          ativo?: boolean
          base_ordem?: number | null
          categoria?: string | null
          created_at?: string
          created_by?: string | null
          descricao_produto?: string | null
          fornecedor_id?: string | null
          fundido_em?: string | null
          id?: string
          is_base?: boolean
          nome?: string
          observacoes?: string | null
          preco_unitario?: number | null
          tipo_produto?: string
          ultima_compra?: string | null
          unidade?: string | null
          updated_at?: string | null
          updated_by?: string | null
          volume_apresentacao?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "insumos_fornecedor_id_fkey"
            columns: ["fornecedor_id"]
            isOneToOne: false
            referencedRelation: "fornecedores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "insumos_fundido_em_fkey"
            columns: ["fundido_em"]
            isOneToOne: false
            referencedRelation: "insumos"
            referencedColumns: ["id"]
          },
        ]
      }
      irrigacao_historico: {
        Row: {
          colaborador_id: string | null
          created_at: string | null
          id: string
          observacao: string | null
          origem: string | null
          projeto_id: string
          setor_id: string
          tempo_anterior_minutos: number | null
          tempo_novo_minutos: number
        }
        ComputedFields: never
        Insert: {
          colaborador_id?: string | null
          created_at?: string | null
          id?: string
          observacao?: string | null
          origem?: string | null
          projeto_id: string
          setor_id: string
          tempo_anterior_minutos?: number | null
          tempo_novo_minutos: number
        }
        Update: {
          colaborador_id?: string | null
          created_at?: string | null
          id?: string
          observacao?: string | null
          origem?: string | null
          projeto_id?: string
          setor_id?: string
          tempo_anterior_minutos?: number | null
          tempo_novo_minutos?: number
        }
        Relationships: [
          {
            foreignKeyName: "irrigacao_historico_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "irrigacao_historico_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores_basico"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "irrigacao_historico_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "irrigacao_historico_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos_ultima_visita"
            referencedColumns: ["projeto_id"]
          },
          {
            foreignKeyName: "irrigacao_historico_setor_id_fkey"
            columns: ["setor_id"]
            isOneToOne: false
            referencedRelation: "irrigacao_setores"
            referencedColumns: ["id"]
          },
        ]
      }
      irrigacao_setores: {
        Row: {
          created_at: string | null
          descricao_area: string | null
          foto_url: string | null
          id: string
          nome: string
          projeto_id: string
          tempo_atual_minutos: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          descricao_area?: string | null
          foto_url?: string | null
          id?: string
          nome: string
          projeto_id: string
          tempo_atual_minutos?: number | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          descricao_area?: string | null
          foto_url?: string | null
          id?: string
          nome?: string
          projeto_id?: string
          tempo_atual_minutos?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "irrigacao_setores_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "irrigacao_setores_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos_ultima_visita"
            referencedColumns: ["projeto_id"]
          },
        ]
      }
      itens_merge_log: {
        Row: {
          contadores: Json | null
          dados_anteriores: Json | null
          duplicado_id: string
          duplicado_nome: string | null
          executado_em: string
          executado_por: string | null
          executado_por_nome: string | null
          id: string
          principal_id: string
          tipo: string
        }
        ComputedFields: never
        Insert: {
          contadores?: Json | null
          dados_anteriores?: Json | null
          duplicado_id: string
          duplicado_nome?: string | null
          executado_em?: string
          executado_por?: string | null
          executado_por_nome?: string | null
          id?: string
          principal_id: string
          tipo: string
        }
        Update: {
          contadores?: Json | null
          dados_anteriores?: Json | null
          duplicado_id?: string
          duplicado_nome?: string | null
          executado_em?: string
          executado_por?: string | null
          executado_por_nome?: string | null
          id?: string
          principal_id?: string
          tipo?: string
        }
        Relationships: []
      }
      locais_cliente: {
        Row: {
          assessores: string | null
          bairro: string | null
          cep: string | null
          cidade: string | null
          cliente_id: string
          cnpj: string | null
          condominio_id: string | null
          contato_principal: string | null
          cpf: string | null
          created_at: string | null
          data_aniversario: string | null
          email: string | null
          endereco_completo: string | null
          estado: string | null
          funcionarios_casa: string | null
          id: string
          inscricao_estadual: string | null
          nome: string
          numero: string | null
          observacoes: string | null
          razao_social: string | null
          rua: string | null
          tipo_cliente: string | null
          tipo_pessoa: string
        }
        ComputedFields: never
        Insert: {
          assessores?: string | null
          bairro?: string | null
          cep?: string | null
          cidade?: string | null
          cliente_id: string
          cnpj?: string | null
          condominio_id?: string | null
          contato_principal?: string | null
          cpf?: string | null
          created_at?: string | null
          data_aniversario?: string | null
          email?: string | null
          endereco_completo?: string | null
          estado?: string | null
          funcionarios_casa?: string | null
          id?: string
          inscricao_estadual?: string | null
          nome: string
          numero?: string | null
          observacoes?: string | null
          razao_social?: string | null
          rua?: string | null
          tipo_cliente?: string | null
          tipo_pessoa?: string
        }
        Update: {
          assessores?: string | null
          bairro?: string | null
          cep?: string | null
          cidade?: string | null
          cliente_id?: string
          cnpj?: string | null
          condominio_id?: string | null
          contato_principal?: string | null
          cpf?: string | null
          created_at?: string | null
          data_aniversario?: string | null
          email?: string | null
          endereco_completo?: string | null
          estado?: string | null
          funcionarios_casa?: string | null
          id?: string
          inscricao_estadual?: string | null
          nome?: string
          numero?: string | null
          observacoes?: string | null
          razao_social?: string | null
          rua?: string | null
          tipo_cliente?: string | null
          tipo_pessoa?: string
        }
        Relationships: [
          {
            foreignKeyName: "locais_cliente_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "locais_cliente_condominio_id_fkey"
            columns: ["condominio_id"]
            isOneToOne: false
            referencedRelation: "condominios"
            referencedColumns: ["id"]
          },
        ]
      }
      login_attempts: {
        Row: {
          failed_count: number
          locked_until: string | null
          updated_at: string
          username: string
        }
        ComputedFields: never
        Insert: {
          failed_count?: number
          locked_until?: string | null
          updated_at?: string
          username: string
        }
        Update: {
          failed_count?: number
          locked_until?: string | null
          updated_at?: string
          username?: string
        }
        Relationships: []
      }
      mafe_correcoes_ia: {
        Row: {
          colaborador_id: string | null
          contexto: string | null
          created_at: string | null
          id: string
          o_que_deveria_ter_feito: string
          o_que_fez: string
          projeto_id: string | null
        }
        ComputedFields: never
        Insert: {
          colaborador_id?: string | null
          contexto?: string | null
          created_at?: string | null
          id?: string
          o_que_deveria_ter_feito: string
          o_que_fez: string
          projeto_id?: string | null
        }
        Update: {
          colaborador_id?: string | null
          contexto?: string | null
          created_at?: string | null
          id?: string
          o_que_deveria_ter_feito?: string
          o_que_fez?: string
          projeto_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "mafe_correcoes_ia_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mafe_correcoes_ia_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores_basico"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mafe_correcoes_ia_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mafe_correcoes_ia_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos_ultima_visita"
            referencedColumns: ["projeto_id"]
          },
        ]
      }
      manutencao_recursos: {
        Row: {
          created_at: string
          horas_uso: number | null
          id: string
          insumo_id: string | null
          maquina_id: string | null
          observacao: string | null
          quantidade: number | null
          tipo: string
          unidade: string | null
          visita_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          horas_uso?: number | null
          id?: string
          insumo_id?: string | null
          maquina_id?: string | null
          observacao?: string | null
          quantidade?: number | null
          tipo: string
          unidade?: string | null
          visita_id: string
        }
        Update: {
          created_at?: string
          horas_uso?: number | null
          id?: string
          insumo_id?: string | null
          maquina_id?: string | null
          observacao?: string | null
          quantidade?: number | null
          tipo?: string
          unidade?: string | null
          visita_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "manutencao_recursos_insumo_id_fkey"
            columns: ["insumo_id"]
            isOneToOne: false
            referencedRelation: "insumos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "manutencao_recursos_maquina_id_fkey"
            columns: ["maquina_id"]
            isOneToOne: false
            referencedRelation: "maquinas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "manutencao_recursos_visita_id_fkey"
            columns: ["visita_id"]
            isOneToOne: false
            referencedRelation: "manutencao_visitas"
            referencedColumns: ["id"]
          },
        ]
      }
      manutencao_servicos: {
        Row: {
          created_at: string
          descricao: string | null
          id: string
          observacao: string | null
          quantidade: number | null
          tipo: string
          unidade: string | null
          visita_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          descricao?: string | null
          id?: string
          observacao?: string | null
          quantidade?: number | null
          tipo: string
          unidade?: string | null
          visita_id: string
        }
        Update: {
          created_at?: string
          descricao?: string | null
          id?: string
          observacao?: string | null
          quantidade?: number | null
          tipo?: string
          unidade?: string | null
          visita_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "manutencao_servicos_visita_id_fkey"
            columns: ["visita_id"]
            isOneToOne: false
            referencedRelation: "manutencao_visitas"
            referencedColumns: ["id"]
          },
        ]
      }
      manutencao_visitas: {
        Row: {
          created_at: string
          created_by: string | null
          data_visita: string
          equipe_ids: string[]
          horas_por_pessoa: Json | null
          horas_trabalhadas: number
          id: string
          midia: Json | null
          observacoes_internas: string | null
          ocorrencias: string | null
          projeto_id: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          data_visita: string
          equipe_ids?: string[]
          horas_por_pessoa?: Json | null
          horas_trabalhadas?: number
          id?: string
          midia?: Json | null
          observacoes_internas?: string | null
          ocorrencias?: string | null
          projeto_id: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          data_visita?: string
          equipe_ids?: string[]
          horas_por_pessoa?: Json | null
          horas_trabalhadas?: number
          id?: string
          midia?: Json | null
          observacoes_internas?: string | null
          ocorrencias?: string | null
          projeto_id?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "manutencao_visitas_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "manutencao_visitas_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos_ultima_visita"
            referencedColumns: ["projeto_id"]
          },
        ]
      }
      maquinas: {
        Row: {
          ativo: boolean
          categoria: string | null
          codigo_interno: string | null
          created_at: string
          created_by: string | null
          horas_acumuladas: number
          horas_limite_manutencao: number
          id: string
          marca: string | null
          modelo: string | null
          nome: string
          numero_serie: string | null
          observacoes: string | null
          proxima_manutencao_em: number | null
          status: string
          ultima_manutencao: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          categoria?: string | null
          codigo_interno?: string | null
          created_at?: string
          created_by?: string | null
          horas_acumuladas?: number
          horas_limite_manutencao?: number
          id?: string
          marca?: string | null
          modelo?: string | null
          nome: string
          numero_serie?: string | null
          observacoes?: string | null
          proxima_manutencao_em?: number | null
          status?: string
          ultima_manutencao?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          ativo?: boolean
          categoria?: string | null
          codigo_interno?: string | null
          created_at?: string
          created_by?: string | null
          horas_acumuladas?: number
          horas_limite_manutencao?: number
          id?: string
          marca?: string | null
          modelo?: string | null
          nome?: string
          numero_serie?: string | null
          observacoes?: string | null
          proxima_manutencao_em?: number | null
          status?: string
          ultima_manutencao?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      maquinas_manutencoes: {
        Row: {
          created_at: string
          created_by: string | null
          custo: number | null
          data_manutencao: string
          descricao: string
          id: string
          maquina_id: string
          observacoes: string | null
          realizado_por: string | null
          tipo: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          custo?: number | null
          data_manutencao: string
          descricao: string
          id?: string
          maquina_id: string
          observacoes?: string | null
          realizado_por?: string | null
          tipo?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          custo?: number | null
          data_manutencao?: string
          descricao?: string
          id?: string
          maquina_id?: string
          observacoes?: string | null
          realizado_por?: string | null
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "maquinas_manutencoes_maquina_id_fkey"
            columns: ["maquina_id"]
            isOneToOne: false
            referencedRelation: "maquinas"
            referencedColumns: ["id"]
          },
        ]
      }
      memorial_descritivo: {
        Row: {
          altura_m: number | null
          altura_max_m: number | null
          altura_min_m: number | null
          categoria: string | null
          created_at: string
          dap: string | null
          id: string
          insumo_id: string | null
          nome_cientifico: string | null
          nome_popular: string
          ordem: number | null
          planta_id: string | null
          projeto_id: string
          quantidade: number
          tipo: string
          unidade: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          altura_m?: number | null
          altura_max_m?: number | null
          altura_min_m?: number | null
          categoria?: string | null
          created_at?: string
          dap?: string | null
          id?: string
          insumo_id?: string | null
          nome_cientifico?: string | null
          nome_popular?: string
          ordem?: number | null
          planta_id?: string | null
          projeto_id: string
          quantidade?: number
          tipo?: string
          unidade?: string | null
          updated_at?: string
        }
        Update: {
          altura_m?: number | null
          altura_max_m?: number | null
          altura_min_m?: number | null
          categoria?: string | null
          created_at?: string
          dap?: string | null
          id?: string
          insumo_id?: string | null
          nome_cientifico?: string | null
          nome_popular?: string
          ordem?: number | null
          planta_id?: string | null
          projeto_id?: string
          quantidade?: number
          tipo?: string
          unidade?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "memorial_descritivo_insumo_id_fkey"
            columns: ["insumo_id"]
            isOneToOne: false
            referencedRelation: "insumos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "memorial_descritivo_planta_id_fkey"
            columns: ["planta_id"]
            isOneToOne: false
            referencedRelation: "plantas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "memorial_descritivo_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "memorial_descritivo_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos_ultima_visita"
            referencedColumns: ["projeto_id"]
          },
        ]
      }
      operador_atendente_padrao: {
        Row: {
          atendente_id: string
          created_at: string
          fornecedor_id: string
          id: string
          operador_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          atendente_id: string
          created_at?: string
          fornecedor_id: string
          id?: string
          operador_id: string
          updated_at?: string
        }
        Update: {
          atendente_id?: string
          created_at?: string
          fornecedor_id?: string
          id?: string
          operador_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "operador_atendente_padrao_atendente_id_fkey"
            columns: ["atendente_id"]
            isOneToOne: false
            referencedRelation: "fornecedor_atendentes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "operador_atendente_padrao_fornecedor_id_fkey"
            columns: ["fornecedor_id"]
            isOneToOne: false
            referencedRelation: "fornecedores"
            referencedColumns: ["id"]
          },
        ]
      }
      orcamento_categorias_markup: {
        Row: {
          ajustado_manualmente: boolean
          categoria: string
          created_at: string
          created_by: string | null
          id: string
          margem_pct: number
          markup_pct: number
          orcamento_id: string
          perfil_id_aplicado: string | null
          piso_margem_pct: number | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          ajustado_manualmente?: boolean
          categoria: string
          created_at?: string
          created_by?: string | null
          id?: string
          margem_pct: number
          markup_pct: number
          orcamento_id: string
          perfil_id_aplicado?: string | null
          piso_margem_pct?: number | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          ajustado_manualmente?: boolean
          categoria?: string
          created_at?: string
          created_by?: string | null
          id?: string
          margem_pct?: number
          markup_pct?: number
          orcamento_id?: string
          perfil_id_aplicado?: string | null
          piso_margem_pct?: number | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "orcamento_categorias_markup_orcamento_id_fkey"
            columns: ["orcamento_id"]
            isOneToOne: false
            referencedRelation: "orcamentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orcamento_categorias_markup_perfil_id_aplicado_fkey"
            columns: ["perfil_id_aplicado"]
            isOneToOne: false
            referencedRelation: "perfis_markup"
            referencedColumns: ["id"]
          },
        ]
      }
      orcamento_checklist: {
        Row: {
          created_at: string | null
          fornecedor_id: string | null
          id: string
          item_id: string | null
          obs: string | null
          orcamento_id: string | null
          qtd_recebida: number | null
          recebido: string | null
          recebido_em: string | null
          recebido_por: string | null
          unidade: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          fornecedor_id?: string | null
          id?: string
          item_id?: string | null
          obs?: string | null
          orcamento_id?: string | null
          qtd_recebida?: number | null
          recebido?: string | null
          recebido_em?: string | null
          recebido_por?: string | null
          unidade?: string | null
        }
        Update: {
          created_at?: string | null
          fornecedor_id?: string | null
          id?: string
          item_id?: string | null
          obs?: string | null
          orcamento_id?: string | null
          qtd_recebida?: number | null
          recebido?: string | null
          recebido_em?: string | null
          recebido_por?: string | null
          unidade?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "orcamento_checklist_fornecedor_id_fkey"
            columns: ["fornecedor_id"]
            isOneToOne: false
            referencedRelation: "fornecedores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orcamento_checklist_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "orcamento_itens"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orcamento_checklist_orcamento_id_fkey"
            columns: ["orcamento_id"]
            isOneToOne: false
            referencedRelation: "orcamentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orcamento_checklist_recebido_por_fkey"
            columns: ["recebido_por"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orcamento_checklist_recebido_por_fkey"
            columns: ["recebido_por"]
            isOneToOne: false
            referencedRelation: "colaboradores_basico"
            referencedColumns: ["id"]
          },
        ]
      }
      orcamento_comissoes: {
        Row: {
          beneficiario: string | null
          created_at: string | null
          id: string
          orcamento_id: string | null
          percentual: number | null
          tipo: string | null
          valor_calculado: number | null
        }
        ComputedFields: never
        Insert: {
          beneficiario?: string | null
          created_at?: string | null
          id?: string
          orcamento_id?: string | null
          percentual?: number | null
          tipo?: string | null
          valor_calculado?: number | null
        }
        Update: {
          beneficiario?: string | null
          created_at?: string | null
          id?: string
          orcamento_id?: string | null
          percentual?: number | null
          tipo?: string | null
          valor_calculado?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "orcamento_comissoes_orcamento_id_fkey"
            columns: ["orcamento_id"]
            isOneToOne: false
            referencedRelation: "orcamentos"
            referencedColumns: ["id"]
          },
        ]
      }
      orcamento_cotacoes: {
        Row: {
          cotado_em: string | null
          cotado_por: string | null
          disponivel: string | null
          fornecedor_id: string | null
          id: string
          item_id: string | null
          obs: string | null
          porte_ofertado: string | null
          status_selecao: string | null
          unidade_ofertada: string | null
          valor_unitario_cotado: number | null
        }
        ComputedFields: never
        Insert: {
          cotado_em?: string | null
          cotado_por?: string | null
          disponivel?: string | null
          fornecedor_id?: string | null
          id?: string
          item_id?: string | null
          obs?: string | null
          porte_ofertado?: string | null
          status_selecao?: string | null
          unidade_ofertada?: string | null
          valor_unitario_cotado?: number | null
        }
        Update: {
          cotado_em?: string | null
          cotado_por?: string | null
          disponivel?: string | null
          fornecedor_id?: string | null
          id?: string
          item_id?: string | null
          obs?: string | null
          porte_ofertado?: string | null
          status_selecao?: string | null
          unidade_ofertada?: string | null
          valor_unitario_cotado?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "orcamento_cotacoes_cotado_por_fkey"
            columns: ["cotado_por"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orcamento_cotacoes_cotado_por_fkey"
            columns: ["cotado_por"]
            isOneToOne: false
            referencedRelation: "colaboradores_basico"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orcamento_cotacoes_fornecedor_id_fkey"
            columns: ["fornecedor_id"]
            isOneToOne: false
            referencedRelation: "fornecedores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orcamento_cotacoes_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "orcamento_itens"
            referencedColumns: ["id"]
          },
        ]
      }
      orcamento_custos_indiretos: {
        Row: {
          ajustado_em: string | null
          ajustado_por: string | null
          ajuste_obs: string | null
          created_at: string | null
          descricao: string | null
          id: string
          markup_override_pct: number | null
          obs: string | null
          orcamento_id: string | null
          quantidade: number | null
          tipo: string | null
          total: number | null
          valor_unitario: number | null
        }
        ComputedFields: never
        Insert: {
          ajustado_em?: string | null
          ajustado_por?: string | null
          ajuste_obs?: string | null
          created_at?: string | null
          descricao?: string | null
          id?: string
          markup_override_pct?: number | null
          obs?: string | null
          orcamento_id?: string | null
          quantidade?: number | null
          tipo?: string | null
          total?: number | null
          valor_unitario?: number | null
        }
        Update: {
          ajustado_em?: string | null
          ajustado_por?: string | null
          ajuste_obs?: string | null
          created_at?: string | null
          descricao?: string | null
          id?: string
          markup_override_pct?: number | null
          obs?: string | null
          orcamento_id?: string | null
          quantidade?: number | null
          tipo?: string | null
          total?: number | null
          valor_unitario?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "orcamento_custos_indiretos_orcamento_id_fkey"
            columns: ["orcamento_id"]
            isOneToOne: false
            referencedRelation: "orcamentos"
            referencedColumns: ["id"]
          },
        ]
      }
      orcamento_fretes: {
        Row: {
          ajustado_em: string | null
          ajustado_por: string | null
          ajuste_obs: string | null
          created_at: string | null
          descricao_percurso: string
          fornecedor_id: string | null
          id: string
          margem_seguranca_pct: number | null
          markup_override_pct: number | null
          obs: string | null
          orcamento_id: string | null
          percurso: string | null
          qtd_esperada: number | null
          qtd_orcar: number | null
          transportador: string | null
          valor_total: number | null
          valor_unitario: number | null
        }
        ComputedFields: never
        Insert: {
          ajustado_em?: string | null
          ajustado_por?: string | null
          ajuste_obs?: string | null
          created_at?: string | null
          descricao_percurso: string
          fornecedor_id?: string | null
          id?: string
          margem_seguranca_pct?: number | null
          markup_override_pct?: number | null
          obs?: string | null
          orcamento_id?: string | null
          percurso?: string | null
          qtd_esperada?: number | null
          qtd_orcar?: number | null
          transportador?: string | null
          valor_total?: number | null
          valor_unitario?: number | null
        }
        Update: {
          ajustado_em?: string | null
          ajustado_por?: string | null
          ajuste_obs?: string | null
          created_at?: string | null
          descricao_percurso?: string
          fornecedor_id?: string | null
          id?: string
          margem_seguranca_pct?: number | null
          markup_override_pct?: number | null
          obs?: string | null
          orcamento_id?: string | null
          percurso?: string | null
          qtd_esperada?: number | null
          qtd_orcar?: number | null
          transportador?: string | null
          valor_total?: number | null
          valor_unitario?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "orcamento_fretes_fornecedor_id_fkey"
            columns: ["fornecedor_id"]
            isOneToOne: false
            referencedRelation: "fornecedores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orcamento_fretes_orcamento_id_fkey"
            columns: ["orcamento_id"]
            isOneToOne: false
            referencedRelation: "orcamentos"
            referencedColumns: ["id"]
          },
        ]
      }
      orcamento_insumos: {
        Row: {
          ajustado_em: string | null
          ajustado_por: string | null
          ajuste_obs: string | null
          calculado_automaticamente: boolean | null
          created_at: string | null
          fornecedor_id: string | null
          id: string
          insumo_id: string | null
          margem_seguranca_pct: number | null
          markup_override_pct: number | null
          markup_pct: number | null
          nome: string
          obs_interna: string | null
          obs_proposta: string | null
          orcamento_id: string | null
          ordem: number | null
          preco_venda_total: number | null
          preco_venda_unitario: number | null
          quantidade_esperada: number | null
          quantidade_orcar: number | null
          unidade: string | null
          valor_total: number | null
          valor_unitario: number | null
        }
        ComputedFields: never
        Insert: {
          ajustado_em?: string | null
          ajustado_por?: string | null
          ajuste_obs?: string | null
          calculado_automaticamente?: boolean | null
          created_at?: string | null
          fornecedor_id?: string | null
          id?: string
          insumo_id?: string | null
          margem_seguranca_pct?: number | null
          markup_override_pct?: number | null
          markup_pct?: number | null
          nome: string
          obs_interna?: string | null
          obs_proposta?: string | null
          orcamento_id?: string | null
          ordem?: number | null
          preco_venda_total?: number | null
          preco_venda_unitario?: number | null
          quantidade_esperada?: number | null
          quantidade_orcar?: number | null
          unidade?: string | null
          valor_total?: number | null
          valor_unitario?: number | null
        }
        Update: {
          ajustado_em?: string | null
          ajustado_por?: string | null
          ajuste_obs?: string | null
          calculado_automaticamente?: boolean | null
          created_at?: string | null
          fornecedor_id?: string | null
          id?: string
          insumo_id?: string | null
          margem_seguranca_pct?: number | null
          markup_override_pct?: number | null
          markup_pct?: number | null
          nome?: string
          obs_interna?: string | null
          obs_proposta?: string | null
          orcamento_id?: string | null
          ordem?: number | null
          preco_venda_total?: number | null
          preco_venda_unitario?: number | null
          quantidade_esperada?: number | null
          quantidade_orcar?: number | null
          unidade?: string | null
          valor_total?: number | null
          valor_unitario?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "orcamento_insumos_fornecedor_id_fkey"
            columns: ["fornecedor_id"]
            isOneToOne: false
            referencedRelation: "fornecedores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orcamento_insumos_insumo_id_fkey"
            columns: ["insumo_id"]
            isOneToOne: false
            referencedRelation: "insumos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orcamento_insumos_orcamento_id_fkey"
            columns: ["orcamento_id"]
            isOneToOne: false
            referencedRelation: "orcamentos"
            referencedColumns: ["id"]
          },
        ]
      }
      orcamento_item_fornecedores: {
        Row: {
          created_at: string
          estrelas: number | null
          fornecedor_id: string
          foto_url: string | null
          id: string
          observacao: string | null
          orcamento_item_id: string
          preco_unitario: number | null
          rank: number
          unidade: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          estrelas?: number | null
          fornecedor_id: string
          foto_url?: string | null
          id?: string
          observacao?: string | null
          orcamento_item_id: string
          preco_unitario?: number | null
          rank?: number
          unidade?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          estrelas?: number | null
          fornecedor_id?: string
          foto_url?: string | null
          id?: string
          observacao?: string | null
          orcamento_item_id?: string
          preco_unitario?: number | null
          rank?: number
          unidade?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "orcamento_item_fornecedores_fornecedor_id_fkey"
            columns: ["fornecedor_id"]
            isOneToOne: false
            referencedRelation: "fornecedores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orcamento_item_fornecedores_orcamento_item_id_fkey"
            columns: ["orcamento_item_id"]
            isOneToOne: false
            referencedRelation: "orcamento_itens"
            referencedColumns: ["id"]
          },
        ]
      }
      orcamento_itens: {
        Row: {
          ajustado_em: string | null
          ajustado_por: string | null
          ajuste_obs: string | null
          categoria: string | null
          created_at: string | null
          custo_unitario: number | null
          fornecedor_escolhido_id: string | null
          id: string
          imposto_pct: number | null
          insumo_id: string | null
          margem_bruta_pct: number | null
          margem_seguranca_pct: number | null
          markup_motivo: string | null
          markup_override_pct: number | null
          markup_pct: number | null
          nome_cientifico: string | null
          nome_popular: string
          obs_interna: string | null
          obs_proposta: string | null
          orcamento_id: string | null
          ordem: number | null
          origem: string | null
          planta_id: string | null
          porte_divergente: boolean | null
          porte_fornecedor: string | null
          porte_solicitado: string | null
          preco_venda_final: number | null
          preco_venda_override: number | null
          preco_venda_unitario: number | null
          quantidade_esperada: number
          quantidade_orcar: number | null
          unidade: string | null
        }
        ComputedFields: never
        Insert: {
          ajustado_em?: string | null
          ajustado_por?: string | null
          ajuste_obs?: string | null
          categoria?: string | null
          created_at?: string | null
          custo_unitario?: number | null
          fornecedor_escolhido_id?: string | null
          id?: string
          imposto_pct?: number | null
          insumo_id?: string | null
          margem_bruta_pct?: number | null
          margem_seguranca_pct?: number | null
          markup_motivo?: string | null
          markup_override_pct?: number | null
          markup_pct?: number | null
          nome_cientifico?: string | null
          nome_popular: string
          obs_interna?: string | null
          obs_proposta?: string | null
          orcamento_id?: string | null
          ordem?: number | null
          origem?: string | null
          planta_id?: string | null
          porte_divergente?: boolean | null
          porte_fornecedor?: string | null
          porte_solicitado?: string | null
          preco_venda_final?: number | null
          preco_venda_override?: number | null
          preco_venda_unitario?: number | null
          quantidade_esperada: number
          quantidade_orcar?: number | null
          unidade?: string | null
        }
        Update: {
          ajustado_em?: string | null
          ajustado_por?: string | null
          ajuste_obs?: string | null
          categoria?: string | null
          created_at?: string | null
          custo_unitario?: number | null
          fornecedor_escolhido_id?: string | null
          id?: string
          imposto_pct?: number | null
          insumo_id?: string | null
          margem_bruta_pct?: number | null
          margem_seguranca_pct?: number | null
          markup_motivo?: string | null
          markup_override_pct?: number | null
          markup_pct?: number | null
          nome_cientifico?: string | null
          nome_popular?: string
          obs_interna?: string | null
          obs_proposta?: string | null
          orcamento_id?: string | null
          ordem?: number | null
          origem?: string | null
          planta_id?: string | null
          porte_divergente?: boolean | null
          porte_fornecedor?: string | null
          porte_solicitado?: string | null
          preco_venda_final?: number | null
          preco_venda_override?: number | null
          preco_venda_unitario?: number | null
          quantidade_esperada?: number
          quantidade_orcar?: number | null
          unidade?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "orcamento_itens_fornecedor_escolhido_id_fkey"
            columns: ["fornecedor_escolhido_id"]
            isOneToOne: false
            referencedRelation: "fornecedores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orcamento_itens_insumo_id_fkey"
            columns: ["insumo_id"]
            isOneToOne: false
            referencedRelation: "insumos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orcamento_itens_orcamento_id_fkey"
            columns: ["orcamento_id"]
            isOneToOne: false
            referencedRelation: "orcamentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orcamento_itens_planta_id_fkey"
            columns: ["planta_id"]
            isOneToOne: false
            referencedRelation: "plantas"
            referencedColumns: ["id"]
          },
        ]
      }
      orcamento_mo: {
        Row: {
          ajustado_em: string | null
          ajustado_por: string | null
          ajuste_obs: string | null
          aliquota_mes_pct: number | null
          cargo_id: string | null
          colaborador_id: string | null
          created_at: string | null
          custo_total: number | null
          id: string
          markup_override_pct: number | null
          orcamento_id: string | null
          qtd_dias: number | null
          qtd_funcionarios: number | null
          salario_diario: number | null
          tipo_nf: string | null
          valor_com_imposto: number | null
        }
        ComputedFields: never
        Insert: {
          ajustado_em?: string | null
          ajustado_por?: string | null
          ajuste_obs?: string | null
          aliquota_mes_pct?: number | null
          cargo_id?: string | null
          colaborador_id?: string | null
          created_at?: string | null
          custo_total?: number | null
          id?: string
          markup_override_pct?: number | null
          orcamento_id?: string | null
          qtd_dias?: number | null
          qtd_funcionarios?: number | null
          salario_diario?: number | null
          tipo_nf?: string | null
          valor_com_imposto?: number | null
        }
        Update: {
          ajustado_em?: string | null
          ajustado_por?: string | null
          ajuste_obs?: string | null
          aliquota_mes_pct?: number | null
          cargo_id?: string | null
          colaborador_id?: string | null
          created_at?: string | null
          custo_total?: number | null
          id?: string
          markup_override_pct?: number | null
          orcamento_id?: string | null
          qtd_dias?: number | null
          qtd_funcionarios?: number | null
          salario_diario?: number | null
          tipo_nf?: string | null
          valor_com_imposto?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "orcamento_mo_cargo_id_fkey"
            columns: ["cargo_id"]
            isOneToOne: false
            referencedRelation: "cargos_mo"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orcamento_mo_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orcamento_mo_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores_basico"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orcamento_mo_orcamento_id_fkey"
            columns: ["orcamento_id"]
            isOneToOne: false
            referencedRelation: "orcamentos"
            referencedColumns: ["id"]
          },
        ]
      }
      orcamento_snapshots: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          orcamento_id: string
          snapshot: NonNullable<Json>
          tipo: string
          versao_sufixo: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          orcamento_id: string
          snapshot: NonNullable<Json>
          tipo: string
          versao_sufixo?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          orcamento_id?: string
          snapshot?: NonNullable<Json>
          tipo?: string
          versao_sufixo?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "orcamento_snapshots_orcamento_id_fkey"
            columns: ["orcamento_id"]
            isOneToOne: false
            referencedRelation: "orcamentos"
            referencedColumns: ["id"]
          },
        ]
      }
      orcamento_transporte: {
        Row: {
          ajustado_em: string | null
          ajustado_por: string | null
          ajuste_obs: string | null
          created_at: string | null
          id: string
          markup_override_pct: number | null
          orcamento_id: string | null
          qtd_dias: number | null
          qtd_km: number | null
          subtotal: number | null
          tipo: string | null
          valor_km: number | null
        }
        ComputedFields: never
        Insert: {
          ajustado_em?: string | null
          ajustado_por?: string | null
          ajuste_obs?: string | null
          created_at?: string | null
          id?: string
          markup_override_pct?: number | null
          orcamento_id?: string | null
          qtd_dias?: number | null
          qtd_km?: number | null
          subtotal?: number | null
          tipo?: string | null
          valor_km?: number | null
        }
        Update: {
          ajustado_em?: string | null
          ajustado_por?: string | null
          ajuste_obs?: string | null
          created_at?: string | null
          id?: string
          markup_override_pct?: number | null
          orcamento_id?: string | null
          qtd_dias?: number | null
          qtd_km?: number | null
          subtotal?: number | null
          tipo?: string | null
          valor_km?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "orcamento_transporte_orcamento_id_fkey"
            columns: ["orcamento_id"]
            isOneToOne: false
            referencedRelation: "orcamentos"
            referencedColumns: ["id"]
          },
        ]
      }
      orcamento_versoes: {
        Row: {
          campo_alterado: string | null
          comentario_final: string | null
          comentario_humano: string | null
          created_at: string | null
          de_para: Json | null
          id: string
          motivo: string | null
          orcamento_id: string | null
          snapshot_id: string | null
          totais: Json | null
          usuario_id: string | null
          valor_anterior: string | null
          valor_novo: string | null
          versao_sufixo: string | null
        }
        ComputedFields: never
        Insert: {
          campo_alterado?: string | null
          comentario_final?: string | null
          comentario_humano?: string | null
          created_at?: string | null
          de_para?: Json | null
          id?: string
          motivo?: string | null
          orcamento_id?: string | null
          snapshot_id?: string | null
          totais?: Json | null
          usuario_id?: string | null
          valor_anterior?: string | null
          valor_novo?: string | null
          versao_sufixo?: string | null
        }
        Update: {
          campo_alterado?: string | null
          comentario_final?: string | null
          comentario_humano?: string | null
          created_at?: string | null
          de_para?: Json | null
          id?: string
          motivo?: string | null
          orcamento_id?: string | null
          snapshot_id?: string | null
          totais?: Json | null
          usuario_id?: string | null
          valor_anterior?: string | null
          valor_novo?: string | null
          versao_sufixo?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "orcamento_versoes_orcamento_id_fkey"
            columns: ["orcamento_id"]
            isOneToOne: false
            referencedRelation: "orcamentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orcamento_versoes_snapshot_id_fkey"
            columns: ["snapshot_id"]
            isOneToOne: false
            referencedRelation: "orcamento_snapshots"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orcamento_versoes_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orcamento_versoes_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "colaboradores_basico"
            referencedColumns: ["id"]
          },
        ]
      }
      orcamentos: {
        Row: {
          aliquota_mes_pct: number | null
          aliquota_produtos_pct: number
          aprovado_por: string | null
          area_m2: number | null
          cidade: string | null
          cliente_id: string | null
          codigo: string
          created_at: string | null
          data_aprovacao: string | null
          data_criacao: string | null
          data_envio: string | null
          data_expiracao: string | null
          data_nao_aprovacao: string | null
          editavel: boolean | null
          estado: string | null
          id: string
          local_endereco: string | null
          local_id: string | null
          margem_negociacao_pct: number | null
          memorial_atualizado_em: string | null
          memorial_snapshot: Json | null
          motivo_nao_aprovacao: string | null
          negociacao_valor: number
          obs_interna: string | null
          obs_proposta: string | null
          observacao_aprovacao: string | null
          perfil_markup_id: string | null
          prazo_validade_dias: number | null
          responsavel_id: string | null
          status: string
          tipo_cliente: string | null
          tipo_nf: string | null
          tipo_proposta_id: string | null
          updated_at: string | null
          valor_negociado_final: number | null
          versao_sufixo: string | null
        }
        ComputedFields: never
        Insert: {
          aliquota_mes_pct?: number | null
          aliquota_produtos_pct?: number
          aprovado_por?: string | null
          area_m2?: number | null
          cidade?: string | null
          cliente_id?: string | null
          codigo: string
          created_at?: string | null
          data_aprovacao?: string | null
          data_criacao?: string | null
          data_envio?: string | null
          data_expiracao?: never
          data_nao_aprovacao?: string | null
          editavel?: boolean | null
          estado?: string | null
          id?: string
          local_endereco?: string | null
          local_id?: string | null
          margem_negociacao_pct?: number | null
          memorial_atualizado_em?: string | null
          memorial_snapshot?: Json | null
          motivo_nao_aprovacao?: string | null
          negociacao_valor?: number
          obs_interna?: string | null
          obs_proposta?: string | null
          observacao_aprovacao?: string | null
          perfil_markup_id?: string | null
          prazo_validade_dias?: number | null
          responsavel_id?: string | null
          status?: string
          tipo_cliente?: string | null
          tipo_nf?: string | null
          tipo_proposta_id?: string | null
          updated_at?: string | null
          valor_negociado_final?: number | null
          versao_sufixo?: string | null
        }
        Update: {
          aliquota_mes_pct?: number | null
          aliquota_produtos_pct?: number
          aprovado_por?: string | null
          area_m2?: number | null
          cidade?: string | null
          cliente_id?: string | null
          codigo?: string
          created_at?: string | null
          data_aprovacao?: string | null
          data_criacao?: string | null
          data_envio?: string | null
          data_expiracao?: never
          data_nao_aprovacao?: string | null
          editavel?: boolean | null
          estado?: string | null
          id?: string
          local_endereco?: string | null
          local_id?: string | null
          margem_negociacao_pct?: number | null
          memorial_atualizado_em?: string | null
          memorial_snapshot?: Json | null
          motivo_nao_aprovacao?: string | null
          negociacao_valor?: number
          obs_interna?: string | null
          obs_proposta?: string | null
          observacao_aprovacao?: string | null
          perfil_markup_id?: string | null
          prazo_validade_dias?: number | null
          responsavel_id?: string | null
          status?: string
          tipo_cliente?: string | null
          tipo_nf?: string | null
          tipo_proposta_id?: string | null
          updated_at?: string | null
          valor_negociado_final?: number | null
          versao_sufixo?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "orcamentos_aprovado_por_fkey"
            columns: ["aprovado_por"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orcamentos_aprovado_por_fkey"
            columns: ["aprovado_por"]
            isOneToOne: false
            referencedRelation: "colaboradores_basico"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orcamentos_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orcamentos_local_id_fkey"
            columns: ["local_id"]
            isOneToOne: false
            referencedRelation: "locais_cliente"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orcamentos_perfil_markup_id_fkey"
            columns: ["perfil_markup_id"]
            isOneToOne: false
            referencedRelation: "perfis_markup"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orcamentos_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orcamentos_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "colaboradores_basico"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orcamentos_tipo_proposta_id_fkey"
            columns: ["tipo_proposta_id"]
            isOneToOne: false
            referencedRelation: "tipos_proposta"
            referencedColumns: ["id"]
          },
        ]
      }
      perfis_markup: {
        Row: {
          arquivado: boolean
          ativo: boolean | null
          created_at: string | null
          criado_por: string | null
          descricao: string | null
          id: string
          nome: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          arquivado?: boolean
          ativo?: boolean | null
          created_at?: string | null
          criado_por?: string | null
          descricao?: string | null
          id?: string
          nome: string
          updated_at?: string
        }
        Update: {
          arquivado?: boolean
          ativo?: boolean | null
          created_at?: string | null
          criado_por?: string | null
          descricao?: string | null
          id?: string
          nome?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "perfis_markup_criado_por_fkey"
            columns: ["criado_por"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "perfis_markup_criado_por_fkey"
            columns: ["criado_por"]
            isOneToOne: false
            referencedRelation: "colaboradores_basico"
            referencedColumns: ["id"]
          },
        ]
      }
      perfis_markup_categorias: {
        Row: {
          categoria: string
          created_at: string | null
          id: string
          imposto_pct: number | null
          margem_pct: number | null
          markup_pct: number
          perfil_id: string | null
          piso_margem_pct: number | null
        }
        ComputedFields: never
        Insert: {
          categoria: string
          created_at?: string | null
          id?: string
          imposto_pct?: number | null
          margem_pct?: number | null
          markup_pct: number
          perfil_id?: string | null
          piso_margem_pct?: number | null
        }
        Update: {
          categoria?: string
          created_at?: string | null
          id?: string
          imposto_pct?: number | null
          margem_pct?: number | null
          markup_pct?: number
          perfil_id?: string | null
          piso_margem_pct?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "perfis_markup_categorias_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfis_markup"
            referencedColumns: ["id"]
          },
        ]
      }
      pipelines: {
        Row: {
          ativo: boolean | null
          created_at: string | null
          descricao: string | null
          id: string
          nome: string
          ordem: number | null
          tipo: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean | null
          created_at?: string | null
          descricao?: string | null
          id?: string
          nome: string
          ordem?: number | null
          tipo: string
        }
        Update: {
          ativo?: boolean | null
          created_at?: string | null
          descricao?: string | null
          id?: string
          nome?: string
          ordem?: number | null
          tipo?: string
        }
        Relationships: []
      }
      pipelines_etapas: {
        Row: {
          area_responsavel: string | null
          cor_sugerida: string | null
          created_at: string | null
          eh_saida: boolean | null
          id: string
          nome: string
          ordem: number
          pipeline_id: string | null
          tempo_medio_dias: number | null
        }
        ComputedFields: never
        Insert: {
          area_responsavel?: string | null
          cor_sugerida?: string | null
          created_at?: string | null
          eh_saida?: boolean | null
          id?: string
          nome: string
          ordem: number
          pipeline_id?: string | null
          tempo_medio_dias?: number | null
        }
        Update: {
          area_responsavel?: string | null
          cor_sugerida?: string | null
          created_at?: string | null
          eh_saida?: boolean | null
          id?: string
          nome?: string
          ordem?: number
          pipeline_id?: string | null
          tempo_medio_dias?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "pipelines_etapas_pipeline_id_fkey"
            columns: ["pipeline_id"]
            isOneToOne: false
            referencedRelation: "pipelines"
            referencedColumns: ["id"]
          },
        ]
      }
      plantas: {
        Row: {
          alerta_validacao: string | null
          altura_m: number | null
          altura_max_m: number | null
          altura_min_m: number | null
          ativo: boolean
          categoria_id: string | null
          created_at: string
          created_by: string | null
          dap_cm: number | null
          embalagem: string | null
          fornecedor_id: string | null
          fundido_em: string | null
          id: string
          midia: Json | null
          nome_cientifico: string | null
          nome_popular: string
          nota_qualidade: number | null
          observacoes: string | null
          porte: string | null
          preco_unitario: number | null
          ultima_compra: string | null
          unidade: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          alerta_validacao?: string | null
          altura_m?: number | null
          altura_max_m?: number | null
          altura_min_m?: number | null
          ativo?: boolean
          categoria_id?: string | null
          created_at?: string
          created_by?: string | null
          dap_cm?: number | null
          embalagem?: string | null
          fornecedor_id?: string | null
          fundido_em?: string | null
          id?: string
          midia?: Json | null
          nome_cientifico?: string | null
          nome_popular: string
          nota_qualidade?: number | null
          observacoes?: string | null
          porte?: string | null
          preco_unitario?: number | null
          ultima_compra?: string | null
          unidade?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          alerta_validacao?: string | null
          altura_m?: number | null
          altura_max_m?: number | null
          altura_min_m?: number | null
          ativo?: boolean
          categoria_id?: string | null
          created_at?: string
          created_by?: string | null
          dap_cm?: number | null
          embalagem?: string | null
          fornecedor_id?: string | null
          fundido_em?: string | null
          id?: string
          midia?: Json | null
          nome_cientifico?: string | null
          nome_popular?: string
          nota_qualidade?: number | null
          observacoes?: string | null
          porte?: string | null
          preco_unitario?: number | null
          ultima_compra?: string | null
          unidade?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "plantas_categoria_id_fkey"
            columns: ["categoria_id"]
            isOneToOne: false
            referencedRelation: "categorias_plantas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "plantas_fornecedor_id_fkey"
            columns: ["fornecedor_id"]
            isOneToOne: false
            referencedRelation: "fornecedores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "plantas_fundido_em_fkey"
            columns: ["fundido_em"]
            isOneToOne: false
            referencedRelation: "plantas"
            referencedColumns: ["id"]
          },
        ]
      }
      processo_etapas: {
        Row: {
          created_at: string
          descricao: string | null
          id: string
          ordem: number
          processo_id: string
          responsavel: string | null
          titulo: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          descricao?: string | null
          id?: string
          ordem?: number
          processo_id: string
          responsavel?: string | null
          titulo: string
        }
        Update: {
          created_at?: string
          descricao?: string | null
          id?: string
          ordem?: number
          processo_id?: string
          responsavel?: string | null
          titulo?: string
        }
        Relationships: [
          {
            foreignKeyName: "processo_etapas_processo_id_fkey"
            columns: ["processo_id"]
            isOneToOne: false
            referencedRelation: "processos"
            referencedColumns: ["id"]
          },
        ]
      }
      processos: {
        Row: {
          area_id: string
          ativo: boolean
          created_at: string
          created_by: string | null
          descricao: string | null
          id: string
          objetivo: string | null
          ordem: number | null
          titulo: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          area_id: string
          ativo?: boolean
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          id?: string
          objetivo?: string | null
          ordem?: number | null
          titulo: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          area_id?: string
          ativo?: boolean
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          id?: string
          objetivo?: string | null
          ordem?: number | null
          titulo?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "processos_area_id_fkey"
            columns: ["area_id"]
            isOneToOne: false
            referencedRelation: "areas"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          area_id: string | null
          ativo: boolean
          avatar_url: string | null
          created_at: string
          email: string | null
          id: string
          nome: string
          telefone: string | null
          ultimo_acesso: string | null
          updated_at: string
          whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          area_id?: string | null
          ativo?: boolean
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          id: string
          nome: string
          telefone?: string | null
          ultimo_acesso?: string | null
          updated_at?: string
          whatsapp?: string | null
        }
        Update: {
          area_id?: string | null
          ativo?: boolean
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          id?: string
          nome?: string
          telefone?: string | null
          ultimo_acesso?: string | null
          updated_at?: string
          whatsapp?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_area_id_fkey"
            columns: ["area_id"]
            isOneToOne: false
            referencedRelation: "areas"
            referencedColumns: ["id"]
          },
        ]
      }
      projeto_arquivos: {
        Row: {
          created_at: string
          id: string
          nome: string
          projeto_id: string
          tamanho: number | null
          tipo: string | null
          uploaded_by: string | null
          url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          nome: string
          projeto_id: string
          tamanho?: number | null
          tipo?: string | null
          uploaded_by?: string | null
          url: string
        }
        Update: {
          created_at?: string
          id?: string
          nome?: string
          projeto_id?: string
          tamanho?: number | null
          tipo?: string | null
          uploaded_by?: string | null
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "projeto_arquivos_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projeto_arquivos_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos_ultima_visita"
            referencedColumns: ["projeto_id"]
          },
        ]
      }
      projeto_comentarios: {
        Row: {
          created_at: string
          id: string
          projeto_id: string
          texto: string
          updated_at: string
          usuario_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          projeto_id: string
          texto: string
          updated_at?: string
          usuario_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          projeto_id?: string
          texto?: string
          updated_at?: string
          usuario_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "projeto_comentarios_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projeto_comentarios_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos_ultima_visita"
            referencedColumns: ["projeto_id"]
          },
        ]
      }
      projeto_mao_de_obra: {
        Row: {
          created_at: string
          descricao: string
          dias_previstos: number
          id: string
          observacoes: string | null
          ordem: number | null
          projeto_id: string
          quantidade_funcionarios: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          descricao?: string
          dias_previstos?: number
          id?: string
          observacoes?: string | null
          ordem?: number | null
          projeto_id: string
          quantidade_funcionarios?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          descricao?: string
          dias_previstos?: number
          id?: string
          observacoes?: string | null
          ordem?: number | null
          projeto_id?: string
          quantidade_funcionarios?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "projeto_mao_de_obra_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projeto_mao_de_obra_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos_ultima_visita"
            referencedColumns: ["projeto_id"]
          },
        ]
      }
      projetos: {
        Row: {
          cliente_id: string
          created_at: string
          created_by: string | null
          data_alvo_interna: string | null
          data_conclusao: string | null
          data_inicio: string | null
          data_previsao: string | null
          data_prometida_cliente: string | null
          data_retorno_prometida: string | null
          descricao: string | null
          dia_vencimento: number | null
          escala_dias_semana: number[] | null
          escala_duracao_dias: number | null
          escala_equipe_qtd: number | null
          escala_periodicidade: string | null
          id: string
          lider_responsavel_id: string | null
          local_id: string | null
          observacoes: string | null
          origem: string | null
          parcelas_config: Json | null
          proximo_contato_em: string | null
          responsavel_id: string | null
          status: string
          substatus: string | null
          temperatura: string | null
          tipo: string
          titulo: string
          updated_at: string
          updated_by: string | null
          usa_mao_de_obra_campo: boolean
          valor_mensal: number | null
          valor_total: number | null
        }
        ComputedFields: never
        Insert: {
          cliente_id: string
          created_at?: string
          created_by?: string | null
          data_alvo_interna?: string | null
          data_conclusao?: string | null
          data_inicio?: string | null
          data_previsao?: string | null
          data_prometida_cliente?: string | null
          data_retorno_prometida?: string | null
          descricao?: string | null
          dia_vencimento?: number | null
          escala_dias_semana?: number[] | null
          escala_duracao_dias?: number | null
          escala_equipe_qtd?: number | null
          escala_periodicidade?: string | null
          id?: string
          lider_responsavel_id?: string | null
          local_id?: string | null
          observacoes?: string | null
          origem?: string | null
          parcelas_config?: Json | null
          proximo_contato_em?: string | null
          responsavel_id?: string | null
          status?: string
          substatus?: string | null
          temperatura?: string | null
          tipo?: string
          titulo: string
          updated_at?: string
          updated_by?: string | null
          usa_mao_de_obra_campo?: boolean
          valor_mensal?: number | null
          valor_total?: number | null
        }
        Update: {
          cliente_id?: string
          created_at?: string
          created_by?: string | null
          data_alvo_interna?: string | null
          data_conclusao?: string | null
          data_inicio?: string | null
          data_previsao?: string | null
          data_prometida_cliente?: string | null
          data_retorno_prometida?: string | null
          descricao?: string | null
          dia_vencimento?: number | null
          escala_dias_semana?: number[] | null
          escala_duracao_dias?: number | null
          escala_equipe_qtd?: number | null
          escala_periodicidade?: string | null
          id?: string
          lider_responsavel_id?: string | null
          local_id?: string | null
          observacoes?: string | null
          origem?: string | null
          parcelas_config?: Json | null
          proximo_contato_em?: string | null
          responsavel_id?: string | null
          status?: string
          substatus?: string | null
          temperatura?: string | null
          tipo?: string
          titulo?: string
          updated_at?: string
          updated_by?: string | null
          usa_mao_de_obra_campo?: boolean
          valor_mensal?: number | null
          valor_total?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "projetos_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projetos_lider_responsavel_id_fkey"
            columns: ["lider_responsavel_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projetos_lider_responsavel_id_fkey"
            columns: ["lider_responsavel_id"]
            isOneToOne: false
            referencedRelation: "colaboradores_basico"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projetos_local_id_fkey"
            columns: ["local_id"]
            isOneToOne: false
            referencedRelation: "locais_cliente"
            referencedColumns: ["id"]
          },
        ]
      }
      propostas: {
        Row: {
          cliente_id: string
          codigo: string
          created_at: string
          created_by: string | null
          data_envio: string | null
          data_resposta: string | null
          descricao: string | null
          id: string
          observacoes: string | null
          projeto_id: string | null
          status: string
          titulo: string
          updated_at: string
          updated_by: string | null
          valor: number | null
        }
        ComputedFields: never
        Insert: {
          cliente_id: string
          codigo: string
          created_at?: string
          created_by?: string | null
          data_envio?: string | null
          data_resposta?: string | null
          descricao?: string | null
          id?: string
          observacoes?: string | null
          projeto_id?: string | null
          status?: string
          titulo: string
          updated_at?: string
          updated_by?: string | null
          valor?: number | null
        }
        Update: {
          cliente_id?: string
          codigo?: string
          created_at?: string
          created_by?: string | null
          data_envio?: string | null
          data_resposta?: string | null
          descricao?: string | null
          id?: string
          observacoes?: string | null
          projeto_id?: string | null
          status?: string
          titulo?: string
          updated_at?: string
          updated_by?: string | null
          valor?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "propostas_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "propostas_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "propostas_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos_ultima_visita"
            referencedColumns: ["projeto_id"]
          },
        ]
      }
      recebimento_itens: {
        Row: {
          altura_m: number | null
          altura_max_m: number | null
          altura_min_m: number | null
          created_at: string
          dap_cm: number | null
          id: string
          insumo_id: string | null
          observacao: string | null
          planta_id: string | null
          quantidade: number
          registro_id: string
          tipo_item: string
          unidade: string | null
        }
        ComputedFields: never
        Insert: {
          altura_m?: number | null
          altura_max_m?: number | null
          altura_min_m?: number | null
          created_at?: string
          dap_cm?: number | null
          id?: string
          insumo_id?: string | null
          observacao?: string | null
          planta_id?: string | null
          quantidade: number
          registro_id: string
          tipo_item: string
          unidade?: string | null
        }
        Update: {
          altura_m?: number | null
          altura_max_m?: number | null
          altura_min_m?: number | null
          created_at?: string
          dap_cm?: number | null
          id?: string
          insumo_id?: string | null
          observacao?: string | null
          planta_id?: string | null
          quantidade?: number
          registro_id?: string
          tipo_item?: string
          unidade?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "recebimento_itens_insumo_id_fkey"
            columns: ["insumo_id"]
            isOneToOne: false
            referencedRelation: "insumos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recebimento_itens_planta_id_fkey"
            columns: ["planta_id"]
            isOneToOne: false
            referencedRelation: "plantas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recebimento_itens_registro_id_fkey"
            columns: ["registro_id"]
            isOneToOne: false
            referencedRelation: "registros"
            referencedColumns: ["id"]
          },
        ]
      }
      registro_insumos: {
        Row: {
          created_at: string
          id: string
          insumo_id: string
          observacao: string | null
          quantidade: number
          registro_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          insumo_id: string
          observacao?: string | null
          quantidade: number
          registro_id: string
        }
        Update: {
          created_at?: string
          id?: string
          insumo_id?: string
          observacao?: string | null
          quantidade?: number
          registro_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "registro_insumos_insumo_id_fkey"
            columns: ["insumo_id"]
            isOneToOne: false
            referencedRelation: "insumos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "registro_insumos_registro_id_fkey"
            columns: ["registro_id"]
            isOneToOne: false
            referencedRelation: "registros"
            referencedColumns: ["id"]
          },
        ]
      }
      registro_maquinas: {
        Row: {
          created_at: string
          horas_utilizadas: number
          id: string
          maquina_id: string
          observacao: string | null
          registro_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          horas_utilizadas?: number
          id?: string
          maquina_id: string
          observacao?: string | null
          registro_id: string
        }
        Update: {
          created_at?: string
          horas_utilizadas?: number
          id?: string
          maquina_id?: string
          observacao?: string | null
          registro_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "registro_maquinas_maquina_id_fkey"
            columns: ["maquina_id"]
            isOneToOne: false
            referencedRelation: "maquinas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "registro_maquinas_registro_id_fkey"
            columns: ["registro_id"]
            isOneToOne: false
            referencedRelation: "registros"
            referencedColumns: ["id"]
          },
        ]
      }
      registros: {
        Row: {
          area_funcional: string | null
          categorias_ids: string[] | null
          cliente_id: string
          colaboradores_ids: string[] | null
          created_at: string
          created_by: string | null
          data_alerta: string | null
          data_servico: string
          descricao: string
          diaria_id: string | null
          equipe_presente_ids: string[] | null
          executores_ids: string[] | null
          hora_servico: string | null
          humor_do_jardim: string | null
          id: string
          local_id: string | null
          midia: Json | null
          observacoes_internas: string | null
          prioridade: string | null
          projeto_id: string | null
          proposta_id: string | null
          solicitante: string | null
          status: string
          status_solicitacao: string | null
          tags: string[] | null
          tipo: string
          trecho_id: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          area_funcional?: string | null
          categorias_ids?: string[] | null
          cliente_id: string
          colaboradores_ids?: string[] | null
          created_at?: string
          created_by?: string | null
          data_alerta?: string | null
          data_servico: string
          descricao: string
          diaria_id?: string | null
          equipe_presente_ids?: string[] | null
          executores_ids?: string[] | null
          hora_servico?: string | null
          humor_do_jardim?: string | null
          id?: string
          local_id?: string | null
          midia?: Json | null
          observacoes_internas?: string | null
          prioridade?: string | null
          projeto_id?: string | null
          proposta_id?: string | null
          solicitante?: string | null
          status?: string
          status_solicitacao?: string | null
          tags?: string[] | null
          tipo: string
          trecho_id?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          area_funcional?: string | null
          categorias_ids?: string[] | null
          cliente_id?: string
          colaboradores_ids?: string[] | null
          created_at?: string
          created_by?: string | null
          data_alerta?: string | null
          data_servico?: string
          descricao?: string
          diaria_id?: string | null
          equipe_presente_ids?: string[] | null
          executores_ids?: string[] | null
          hora_servico?: string | null
          humor_do_jardim?: string | null
          id?: string
          local_id?: string | null
          midia?: Json | null
          observacoes_internas?: string | null
          prioridade?: string | null
          projeto_id?: string | null
          proposta_id?: string | null
          solicitante?: string | null
          status?: string
          status_solicitacao?: string | null
          tags?: string[] | null
          tipo?: string
          trecho_id?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "registros_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "registros_diaria_id_fkey"
            columns: ["diaria_id"]
            isOneToOne: false
            referencedRelation: "diarias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "registros_local_id_fkey"
            columns: ["local_id"]
            isOneToOne: false
            referencedRelation: "locais_cliente"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "registros_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "registros_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos_ultima_visita"
            referencedColumns: ["projeto_id"]
          },
          {
            foreignKeyName: "registros_proposta_id_fkey"
            columns: ["proposta_id"]
            isOneToOne: false
            referencedRelation: "propostas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "registros_trecho_id_fkey"
            columns: ["trecho_id"]
            isOneToOne: false
            referencedRelation: "trechos"
            referencedColumns: ["id"]
          },
        ]
      }
      registros_historico: {
        Row: {
          acao: string
          campos_alterados: string[] | null
          created_at: string
          dados_anteriores: Json | null
          dados_novos: Json | null
          id: string
          registro_id: string
          usuario_id: string | null
        }
        ComputedFields: never
        Insert: {
          acao: string
          campos_alterados?: string[] | null
          created_at?: string
          dados_anteriores?: Json | null
          dados_novos?: Json | null
          id?: string
          registro_id: string
          usuario_id?: string | null
        }
        Update: {
          acao?: string
          campos_alterados?: string[] | null
          created_at?: string
          dados_anteriores?: Json | null
          dados_novos?: Json | null
          id?: string
          registro_id?: string
          usuario_id?: string | null
        }
        Relationships: []
      }
      solicitacoes_compras: {
        Row: {
          condicao_pagamento: string | null
          created_at: string
          data_solicitacao: string
          decidido_em: string | null
          decidido_por: string | null
          decidido_por_nome: string | null
          id: string
          link_ou_contato: string | null
          motivo: string
          motivo_recusa: string | null
          observacoes: string | null
          solicitante_id: string | null
          solicitante_nome: string
          status: string
          updated_at: string
          urgencia: string
          valor_estimado: number | null
        }
        ComputedFields: never
        Insert: {
          condicao_pagamento?: string | null
          created_at?: string
          data_solicitacao?: string
          decidido_em?: string | null
          decidido_por?: string | null
          decidido_por_nome?: string | null
          id?: string
          link_ou_contato?: string | null
          motivo: string
          motivo_recusa?: string | null
          observacoes?: string | null
          solicitante_id?: string | null
          solicitante_nome: string
          status?: string
          updated_at?: string
          urgencia?: string
          valor_estimado?: number | null
        }
        Update: {
          condicao_pagamento?: string | null
          created_at?: string
          data_solicitacao?: string
          decidido_em?: string | null
          decidido_por?: string | null
          decidido_por_nome?: string | null
          id?: string
          link_ou_contato?: string | null
          motivo?: string
          motivo_recusa?: string | null
          observacoes?: string | null
          solicitante_id?: string | null
          solicitante_nome?: string
          status?: string
          updated_at?: string
          urgencia?: string
          valor_estimado?: number | null
        }
        Relationships: []
      }
      system_state: {
        Row: {
          created_at: string
          key: string
          value: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          key: string
          value?: boolean
        }
        Update: {
          created_at?: string
          key?: string
          value?: boolean
        }
        Relationships: []
      }
      tipos_proposta: {
        Row: {
          ativo: boolean | null
          created_at: string | null
          descricao: string | null
          id: string
          nome_completo: string
          sigla: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean | null
          created_at?: string | null
          descricao?: string | null
          id?: string
          nome_completo: string
          sigla: string
        }
        Update: {
          ativo?: boolean | null
          created_at?: string | null
          descricao?: string | null
          id?: string
          nome_completo?: string
          sigla?: string
        }
        Relationships: []
      }
      trechos: {
        Row: {
          cliente_id: string
          created_at: string
          created_by: string | null
          descricao: string | null
          id: string
          nome: string
          ordem: number | null
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          cliente_id: string
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          id?: string
          nome: string
          ordem?: number | null
          updated_by?: string | null
        }
        Update: {
          cliente_id?: string
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          id?: string
          nome?: string
          ordem?: number | null
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "trechos_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      user_access_security: {
        Row: {
          must_change_password: boolean
          temp_password_expires_at: string | null
          updated_at: string
          user_id: string
          username: string | null
        }
        ComputedFields: never
        Insert: {
          must_change_password?: boolean
          temp_password_expires_at?: string | null
          updated_at?: string
          user_id: string
          username?: string | null
        }
        Update: {
          must_change_password?: boolean
          temp_password_expires_at?: string | null
          updated_at?: string
          user_id?: string
          username?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["user_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["user_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["user_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      colaboradores_basico: {
        Row: {
          area: string | null
          area_id: string | null
          ativo: boolean | null
          cargo: string | null
          foto_url: string | null
          id: string | null
          nome: string | null
        }
        ComputedFields: never
        Insert: {
          area?: string | null
          area_id?: string | null
          ativo?: boolean | null
          cargo?: string | null
          foto_url?: string | null
          id?: string | null
          nome?: string | null
        }
        Update: {
          area?: string | null
          area_id?: string | null
          ativo?: boolean | null
          cargo?: string | null
          foto_url?: string | null
          id?: string | null
          nome?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "colaboradores_area_id_fkey"
            columns: ["area_id"]
            isOneToOne: false
            referencedRelation: "areas"
            referencedColumns: ["id"]
          },
        ]
      }
      estoque_saldo: {
        Row: {
          item_id: string | null
          item_tipo: string | null
          saldo: number | null
          total_entradas: number | null
          total_saidas: number | null
          ultima_movimentacao: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      projetos_ultima_visita: {
        Row: {
          projeto_id: string | null
          ultima_visita: string | null
        }
        ComputedFields: never
        Insert: {
          projeto_id?: string | null
          ultima_visita?: never
        }
        Update: {
          projeto_id?: string | null
          ultima_visita?: never
        }
        Relationships: []
      }
    }
    Functions: {
      ajustar_markup_categoria: {
        Args: {
          p_categoria: string
          p_margem_pct: number
          p_markup_pct: number
          p_motivo: string
          p_orcamento_id: string
        }
        Returns: undefined
      }
      buscar_fornecedores: {
        Args: { p_limit?: number; p_query: string }
        Returns: {
          cidade: string
          estado: string
          id: string
          nome: string
        }[]
      }
      buscar_insumos: {
        Args: { p_limit?: number; p_query: string }
        Returns: {
          categoria: string
          id: string
          nome: string
          unidade: string
        }[]
      }
      buscar_plantas: {
        Args: { p_limit?: number; p_query: string }
        Returns: {
          altura_m: number
          categoria_id: string
          dap_cm: number
          id: string
          nome_cientifico: string
          nome_popular: string
          porte: string
          preco_unitario: number
          unidade: string
        }[]
      }
      caixa_base_folha: { Args: { p_mes: string }; Returns: Json }
      caixa_catalogos: { Args: Record<PropertyKey, never>; Returns: Json }
      caixa_confirmar_dado: { Args: { p_id: string }; Returns: undefined }
      caixa_copiar_pagamento: { Args: { p_id: string }; Returns: Json }
      caixa_criar: {
        Args: { p_confirmado?: boolean; p_dados: Json; p_tipo: string }
        Returns: Json
      }
      caixa_detalhe: { Args: { p_id: string }; Returns: Json }
      caixa_lista: {
        Args: {
          p_aba: string
          p_cursor?: Json
          p_filtros?: Json
          p_limite?: number
        }
        Returns: Json
      }
      caixa_lote: {
        Args: { p_confirmado?: boolean; p_linhas: Json }
        Returns: Json
      }
      caixa_parcelar: {
        Args: {
          p_ate?: string
          p_confirmado?: boolean
          p_dados: Json
          p_modo: string
          p_vezes?: number
        }
        Returns: Json
      }
      caixa_parecidos: {
        Args: { p_nome: string; p_tipo: string }
        Returns: Json
      }
      caixa_pendencias: { Args: Record<PropertyKey, never>; Returns: Json }
      caixa_recusar_dado: {
        Args: { p_id: string; p_motivo: string }
        Returns: undefined
      }
      caixa_resumo: { Args: { p_mes?: string }; Returns: Json }
      caixa_sugestoes: { Args: { p: Json }; Returns: Json }
      can_access_avaliacao: {
        Args: { p_colaborador_id: string; p_user_id: string }
        Returns: boolean
      }
      can_access_diario_project: {
        Args: { _projeto_id: string; _user_id: string }
        Returns: boolean
      }
      can_access_manutencao_client: {
        Args: { _cliente_id: string; _user_id: string }
        Returns: boolean
      }
      can_access_midia_path: {
        Args: { _name: string; _user_id: string }
        Returns: boolean
      }
      can_access_projeto_arquivos: {
        Args: { _projeto_id: string; _user_id: string }
        Returns: boolean
      }
      can_manage_users: { Args: { _user_id: string }; Returns: boolean }
      can_view_demanda: {
        Args: { _demanda_id: string; _user_id: string }
        Returns: boolean
      }
      catalogo_precos: {
        Args: { p_ids: string[]; p_tipo: string }
        Returns: {
          id: string
          preco_unitario: number
        }[]
      }
      check_inactive_clients: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_old_form_drafts: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      colaborador_financeiro: {
        Args: { p_ids: string[] }
        Returns: {
          data_registro: string
          empresa: string
          id: string
          pagar_pela_conta_id: string
          situacao_registro: string
        }[]
      }
      colaborador_financeiro_salvar: {
        Args: {
          p_conta: string
          p_data_registro: string
          p_id: string
          p_situacao: string
        }
        Returns: undefined
      }
      create_diario_visita_with_details: {
        Args: { payload: Json }
        Returns: string
      }
      detectar_fornecedores_duplicados: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      estoque_valores: {
        Args: { _ids: string[] }
        Returns: {
          id: string
          preco_unitario: number
          valor_total: number
        }[]
      }
      fin1_authorized: { Args: { p_totals?: boolean }; Returns: boolean }
      fin2_centro_ok: { Args: { p: Json }; Returns: boolean }
      fin2_destino: {
        Args: {
          p_mov: Omit<
            Database["public"]["Tables"]["financeiro_movimentacoes"]["Row"],
            Database["public"]["Tables"]["financeiro_movimentacoes"]["ComputedFields"]
          >
        }
        Returns: {
          agencia: string | null
          apelido: string | null
          ativo: boolean
          atualizado_por: string | null
          banco: string | null
          chave_pix: string | null
          colaborador_id: string | null
          confirmado: boolean
          confirmado_em: string | null
          confirmado_por: string | null
          conta: string | null
          created_at: string
          criado_por: string | null
          documento_titular: string | null
          fornecedor_id: string | null
          id: string
          motivo_recusa: string | null
          principal: boolean
          recusado_em: string | null
          recusado_por: string | null
          tipo: string
          tipo_chave: string | null
          tipo_conta: string | null
          titular: string | null
          updated_at: string
        }
        SetofOptions: {
          from: "financeiro_movimentacoes"
          to: "dados_pagamento"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      financeiro_categoria_decidir: {
        Args: { p_acao: string; p_destino?: string; p_id: string }
        Returns: Json
      }
      financeiro_importar: {
        Args: { p_confirmado?: boolean; p_linhas: Json }
        Returns: Json
      }
      financeiro_operar: {
        Args: {
          p_acao: string
          p_confirmado?: boolean
          p_dados?: Json
          p_ids?: string[]
          p_motivo?: string
        }
        Returns: Json
      }
      financeiro_resolver_nome: {
        Args: { p_mov_tipo?: string; p_nome: string; p_tipo: string }
        Returns: Json
      }
      financeiro_resumo: {
        Args: {
          p_area?: string
          p_categoria?: string
          p_conta?: string
          p_criterio?: string
          p_mes: string
          p_projeto?: string
          p_status?: string
        }
        Returns: Json
      }
      financeiro_saldo_inicial: {
        Args: { p_conta: string; p_data: string; p_valor: number }
        Returns: undefined
      }
      financeiro_saldos: { Args: { p_data: string }; Returns: Json }
      financeiro_saldos_linhas: { Args: { p_ids: string[] }; Returns: Json }
      fornecedor_contatos: {
        Args: { p_ids: string[] }
        Returns: {
          cnpj: string
          email: string
          endereco: string
          id: string
          telefone: string
          whatsapp: string
        }[]
      }
      gerar_codigo_orcamento: { Args: { p_sigla: string }; Returns: string }
      get_colaborador_id: { Args: { _user_id: string }; Returns: string }
      get_user_area: { Args: { _user_id: string }; Returns: string }
      get_user_id_by_username: { Args: { _username: string }; Returns: string }
      has_any_role: {
        Args: {
          _roles: Database["public"]["Enums"]["user_role"][]
          _user_id: string
        }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["user_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_allocated_to_project: {
        Args: { _projeto_id: string; _user_id: string }
        Returns: boolean
      }
      is_colaborador_ativo: { Args: { _user_id: string }; Returns: boolean }
      is_manager_or_admin: { Args: { _user_id: string }; Returns: boolean }
      match_catalogo: {
        Args: { p_limit?: number; p_query: string; p_tipo: string }
        Returns: {
          fonte: string
          item_id: string
          nome: string
          nome_secundario: string
          score: number
          status: string
        }[]
      }
      mcp_describe_table: { Args: { p_tabela: string }; Returns: Json }
      mcp_list_public_tables: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      merge_fornecedores: {
        Args: { p_duplicado_ids: string[]; p_principal_id: string }
        Returns: Json
      }
      merge_insumos: {
        Args: { p_duplicado_ids: string[]; p_principal_id: string }
        Returns: Json
      }
      merge_plantas: {
        Args: { p_duplicado_ids: string[]; p_principal_id: string }
        Returns: Json
      }
      norm_catalogo: { Args: { t: string }; Returns: string }
      normalize_cnpj: { Args: { _cnpj: string }; Returns: string }
      normalize_fornecedor_nome: { Args: { _nome: string }; Returns: string }
      pode_ver_contato_fornecedor: {
        Args: { _user_id: string }
        Returns: boolean
      }
      pode_ver_preco_catalogo: { Args: { _user_id: string }; Returns: boolean }
      projeto_id_from_path: { Args: { _name: string }; Returns: string }
      record_login_failure: { Args: { _username: string }; Returns: undefined }
      set_fornecedor_mercado: {
        Args: { p_fornecedor_id: string; p_mercado: string }
        Returns: undefined
      }
      show_limit: { Args: Record<PropertyKey, never>; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
      sugerir_duplicados_catalogo: {
        Args: { p_limiar?: number; p_limit?: number; p_tipo: string }
        Returns: {
          a_id: string
          a_nome: string
          a_secundario: string
          b_id: string
          b_nome: string
          b_secundario: string
          score: number
        }[]
      }
      unaccent_safe: { Args: { t: string }; Returns: string }
    }
    Enums: {
      user_role:
        | "admin"
        | "gestor"
        | "operador"
        | "administrativo"
        | "gestao_campo"
        | "responsavel_obra"
        | "operador_campo"
        | "arquitetura"
        | "diretor"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      user_role: [
        "admin",
        "gestor",
        "operador",
        "administrativo",
        "gestao_campo",
        "responsavel_obra",
        "operador_campo",
        "arquitetura",
        "diretor",
      ],
    },
  },
} as const
