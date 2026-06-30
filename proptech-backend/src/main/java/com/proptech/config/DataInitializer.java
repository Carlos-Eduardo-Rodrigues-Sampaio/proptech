package com.proptech.config;

import com.proptech.entity.*;
import com.proptech.enums.*;
import com.proptech.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final CondominioRepository    condominioRepository;
    private final UsuarioRepository       usuarioRepository;
    private final ChamadoRepository       chamadoRepository;
    private final OrdemServicoRepository  ordemServicoRepository;
    private final PasswordEncoder         passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        // Checa pelo e-mail do admin, não pela contagem de condomínios,
        // pois o data.sql já insere condomínios antes deste método rodar.
        if (usuarioRepository.existsByEmail("admin@proptech.com")) {
            log.info("Banco já populado — seed ignorado.");
            return;
        }

        log.info("Populando banco de dados com dados iniciais...");

        // Usa o primeiro condomínio ativo que o data.sql inseriu
        Condominio cond = condominioRepository.findAll().stream()
            .filter(c -> c.getStatus() == StatusCondominio.ATIVO)
            .findFirst()
            .orElseGet(() -> condominioRepository.save(Condominio.builder()
                .nome("Condomínio Jardim das Flores")
                .cnpj("12.345.678/0001-99")
                .endereco("Rua das Flores, 100 – São Paulo, SP")
                .status(StatusCondominio.ATIVO)
                .build()));

        // ── Admin (Síndico) ──────────────────────────────────────
        Usuario admin = usuarioRepository.save(Usuario.builder()
            .nome("Carlos Síndico")
            .email("admin@proptech.com")
            .senha(passwordEncoder.encode("123456"))
            .cpf("123.456.789-00")
            .telefone("(11) 99999-0001")
            .endereco("Rua das Flores, 100 – Apto 1")
            .dataNascimento(LocalDate.of(1980, 5, 15))
            .role(Role.ADMIN)
            .condominio(cond)
            .ativo(true)
            .build());

        // ── Moradores ────────────────────────────────────────────
        Usuario ana = usuarioRepository.save(Usuario.builder()
            .nome("Ana Morador")
            .email("ana@email.com")
            .senha(passwordEncoder.encode("123456"))
            .cpf("987.654.321-00")
            .telefone("(11) 98888-0002")
            .endereco("Rua das Flores, 100 – Apto 201")
            .dataNascimento(LocalDate.of(1992, 8, 20))
            .role(Role.MORADOR)
            .condominio(cond)
            .ativo(true)
            .build());

        Usuario joao = usuarioRepository.save(Usuario.builder()
            .nome("João Silva")
            .email("joao@email.com")
            .senha(passwordEncoder.encode("123456"))
            .cpf("111.222.333-44")
            .telefone("(11) 97777-0003")
            .endereco("Rua das Flores, 100 – Apto 305")
            .dataNascimento(LocalDate.of(1985, 12, 1))
            .role(Role.MORADOR)
            .condominio(cond)
            .ativo(true)
            .build());

        Usuario maria = usuarioRepository.save(Usuario.builder()
            .nome("Maria Costa")
            .email("maria@email.com")
            .senha(passwordEncoder.encode("123456"))
            .cpf("222.333.444-55")
            .telefone("(11) 96666-0004")
            .endereco("Av. Paulista, 500 – Apto 102")
            .dataNascimento(LocalDate.of(1990, 3, 10))
            .role(Role.MORADOR)
            .condominio(cond)
            .ativo(true)
            .build());

        // ── Chamado 1: Aberto ────────────────────────────────────
        Chamado c1 = Chamado.builder()
            .titulo("Vazamento na caixa d'água")
            .descricao("Há um vazamento na caixa d'água do 3º andar. A água está escorrendo pela parede.")
            .tipo(TipoChamado.HIDRAULICA)
            .prioridade(Prioridade.ALTA)
            .morador(ana)
            .condominio(cond)
            .build();
        c1.adicionarHistorico(StatusChamado.ABERTO, "Chamado aberto pelo morador.");
        chamadoRepository.save(c1);

        // ── Chamado 2: Em Andamento + OS ─────────────────────────
        Chamado c2 = Chamado.builder()
            .titulo("Lâmpada queimada no corredor")
            .descricao("A lâmpada do corredor do 2º andar está queimada há 3 dias.")
            .tipo(TipoChamado.ELETRICA)
            .prioridade(Prioridade.MEDIA)
            .morador(joao)
            .condominio(cond)
            .build();
        c2.adicionarHistorico(StatusChamado.ABERTO, "Chamado aberto.");
        c2.adicionarHistorico(StatusChamado.EM_ANDAMENTO, "Técnico acionado.");
        chamadoRepository.save(c2);

        OrdemServico os1 = OrdemServico.builder()
            .chamado(c2)
            .descricao("Substituição de lâmpada LED 15W no corredor 2º andar.")
            .responsavel("Eletricista João Pereira")
            .status(StatusOrdemServico.EM_EXECUCAO)
            .previsaoConclusao(LocalDate.now().plusDays(2))
            .build();
        ordemServicoRepository.save(os1);

        // ── Chamado 3: Concluído + OS ─────────────────────────────
        Chamado c3 = Chamado.builder()
            .titulo("Portão da garagem com defeito")
            .descricao("O portão automático da garagem não está fechando completamente.")
            .tipo(TipoChamado.INFRAESTRUTURA)
            .prioridade(Prioridade.ALTA)
            .morador(ana)
            .condominio(cond)
            .build();
        c3.adicionarHistorico(StatusChamado.ABERTO, "Chamado aberto.");
        c3.adicionarHistorico(StatusChamado.EM_ANDAMENTO, "Empresa de manutenção acionada.");
        c3.adicionarHistorico(StatusChamado.CONCLUIDO, "Portão reparado com sucesso.");
        chamadoRepository.save(c3);

        OrdemServico os2 = OrdemServico.builder()
            .chamado(c3)
            .descricao("Manutenção no motor e ajuste do trilho do portão automático.")
            .responsavel("TechPortas Automações")
            .status(StatusOrdemServico.CONCLUIDA)
            .previsaoConclusao(LocalDate.now().minusDays(5))
            .build();
        ordemServicoRepository.save(os2);

        // ── Chamado 4: Aberto ────────────────────────────────────
        Chamado c4 = Chamado.builder()
            .titulo("Limpeza da área de lazer")
            .descricao("A piscina e churrasqueira precisam de limpeza urgente após o evento do final de semana.")
            .tipo(TipoChamado.LIMPEZA)
            .prioridade(Prioridade.BAIXA)
            .morador(joao)
            .condominio(cond)
            .build();
        c4.adicionarHistorico(StatusChamado.ABERTO, "Chamado aberto pelo morador.");
        chamadoRepository.save(c4);

        // ── Chamado 5: Em Andamento + OS ─────────────────────────
        Chamado c5 = Chamado.builder()
            .titulo("Câmera de segurança offline")
            .descricao("A câmera da entrada principal está sem sinal desde ontem à noite.")
            .tipo(TipoChamado.SEGURANCA)
            .prioridade(Prioridade.ALTA)
            .morador(maria)
            .condominio(cond)
            .build();
        c5.adicionarHistorico(StatusChamado.ABERTO, "Chamado aberto.");
        c5.adicionarHistorico(StatusChamado.EM_ANDAMENTO, "Técnico de segurança verificando o equipamento.");
        chamadoRepository.save(c5);

        OrdemServico os3 = OrdemServico.builder()
            .chamado(c5)
            .descricao("Substituição e configuração de câmera de segurança IP Full HD.")
            .responsavel("SegTech Sistemas")
            .status(StatusOrdemServico.PENDENTE)
            .previsaoConclusao(LocalDate.now().plusDays(3))
            .build();
        ordemServicoRepository.save(os3);

        log.info("✅ Seed concluído! Admin: admin@proptech.com | Moradores: ana@email.com, joao@email.com, maria@email.com | Senha: 123456");
    }
}
