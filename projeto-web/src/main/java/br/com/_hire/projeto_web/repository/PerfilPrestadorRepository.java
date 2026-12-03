package br.com._hire.projeto_web.repository;

import br.com._hire.projeto_web.entity.PerfilPrestador;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface PerfilPrestadorRepository extends JpaRepository<PerfilPrestador, UUID> {

    Optional<PerfilPrestador> findByUsuarioId(UUID usuarioId);

    boolean existsByUsuarioId(UUID usuarioId);

    /**
     * Busca por trecho do nome (já em minúsculas, com % e escape '!').
     * Os parâmetros nunca são nulos: o service manda "%" quando não há filtro de nome.
     */
    @Query("""
            select p from PerfilPrestador p join fetch p.usuario u
            where (:apenasAtivos = false or p.ativo = true)
              and lower(u.nome) like :nome escape '!'
            """)
    List<PerfilPrestador> buscar(@Param("apenasAtivos") boolean apenasAtivos,
                                 @Param("nome") String nomeLike);

    /** Como {@link #buscar}, restrito a quem atende ao menos uma das categorias informadas. */
    @Query("""
            select p from PerfilPrestador p join fetch p.usuario u
            where (:apenasAtivos = false or p.ativo = true)
              and lower(u.nome) like :nome escape '!'
              and exists (select 1 from PrestadorCategoria pc
                          where pc.perfilPrestador = p and pc.categoria.id in :categoriaIds)
            """)
    List<PerfilPrestador> buscarPorCategorias(@Param("apenasAtivos") boolean apenasAtivos,
                                              @Param("nome") String nomeLike,
                                              @Param("categoriaIds") Collection<Integer> categoriaIds);
}
