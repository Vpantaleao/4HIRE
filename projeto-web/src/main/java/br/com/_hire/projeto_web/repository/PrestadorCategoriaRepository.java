package br.com._hire.projeto_web.repository;

import br.com._hire.projeto_web.entity.PrestadorCategoria;
import br.com._hire.projeto_web.entity.PrestadorCategoriaId;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

@Repository
public interface PrestadorCategoriaRepository
        extends JpaRepository<PrestadorCategoria, PrestadorCategoriaId> {

    List<PrestadorCategoria> findByPerfilPrestadorId(UUID perfilPrestadorId);

    List<PrestadorCategoria> findByCategoriaId(Integer categoriaId);

    boolean existsByPerfilPrestadorIdAndCategoriaId(UUID perfilPrestadorId, Integer categoriaId);

    List<PrestadorCategoria> findByCategoriaIdAndPerfilPrestadorAtivoTrue(Integer categoriaId);

    /** Vínculos (com a categoria já carregada) de vários prestadores numa consulta só. */
    @Query("select pc from PrestadorCategoria pc join fetch pc.categoria where pc.perfilPrestador.id in :perfilIds")
    List<PrestadorCategoria> buscarComCategoriaPorPrestadores(@Param("perfilIds") Collection<UUID> perfilIds);
}