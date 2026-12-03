package br.com._hire.projeto_web.repository;

import br.com._hire.projeto_web.entity.SolicitacaoOrcamento;
import br.com._hire.projeto_web.enums.StatusOrcamento;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface SolicitacaoOrcamentoRepository extends JpaRepository<SolicitacaoOrcamento, UUID> {

    List<SolicitacaoOrcamento> findByClienteIdOrderByDataSolicitacaoDesc(UUID clienteId);

    List<SolicitacaoOrcamento> findByPerfilPrestadorIdOrderByDataSolicitacaoDesc(UUID perfilPrestadorId);

    List<SolicitacaoOrcamento> findByClienteIdAndStatusAtualOrderByDataSolicitacaoDesc(UUID clienteId, StatusOrcamento status);

    List<SolicitacaoOrcamento> findByPerfilPrestadorIdAndStatusAtualOrderByDataSolicitacaoDesc(UUID perfilPrestadorId, StatusOrcamento status);

    boolean existsByConversaId(UUID conversaId);
}