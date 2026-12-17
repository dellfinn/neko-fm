![Neko FM, um gato de fones diante da baía do Rio de Janeiro ao entardecer](docs/neko-fm.png)

# Neko FM

Rádio lo-fi para estudar com a janela aberta para o Rio. No parapeito, um gato acompanha o dia, passeia entre a caneca e os livros e cochila quando escurece.

[Abrir o Neko FM](https://neko-fm.vercel.app/)

## Uma sessão de estudo

1. Escolha a estação no player. Para ouvir música brasileira, selecione **Bossa Lo-fi**. A faixa original *Varanda de domingo* é sintetizada no navegador em um ciclo de 72 segundos.
2. Combine chuva, lareira e mar pelos atalhos. Abra o **Mixer** para ajustar cada volume ou ouvir apenas os sons ambientes.
3. Adicione uma tarefa e inicie o Pomodoro. O padrão é de 25 minutos de foco, 5 de pausa e uma pausa longa de 15 minutos a cada quatro ciclos.
4. Use **Sincronizar** para convidar alguém. O link contém o instante em que o ciclo termina. Cada pessoa controla suas pausas, a música e suas próprias tarefas.

## A vista da janela

No topo da página, alterne entre **2D animado** e **Leve**. O primeiro desenha o cenário em pixel art, com o passeio do gato, o trem e as festas do calendário. O segundo usa uma ilustração com movimentos discretos. A escolha do cenário é independente do clima.

| Horário local no modo automático | Lugar |
| --- | --- |
| 05h às 13h59 | Rio de Janeiro |
| 14h às 20h59 | Avenida Paulista |
| 21h às 04h59 | Lareira |

Para permanecer em um lugar, escolha o nome no seletor. O relógio usa o fuso da cidade escolhida ou o do navegador.

O mixer controla o som da passagem do trem nas vistas urbanas em 2D. É preciso iniciar uma rádio ou um ambiente para ouvi-lo. Chuva, fogo e mar usam gravações em ciclos de 36 segundos. As fontes estão em [créditos](dist/creditos.txt). As imagens e as gravações entram no cache ao primeiro uso. Sem conexão, uma mídia ainda não carregada dá lugar ao desenho local ou ao som sintetizado. O trem precisa de sua gravação.

## Reprodução em segundo plano

Inicie a reprodução e mantenha a aba aberta. É possível alternar de aba ou minimizar a janela. Nos dispositivos compatíveis, os controles de mídia do sistema pausam e retomam a música e os ambientes juntos. Avançar e voltar alterna entre as três rádios e a Bossa. A rádio volta ao vivo e a Bossa retoma do ponto da pausa.

As animações param quando a página fica oculta. O Pomodoro usa o horário de término e atualiza a contagem ao voltar. O sistema pode suspender o áudio ou atrasar o aviso do timer com a tela bloqueada, principalmente em celulares com economia de bateria.

## Sala de estudo

Clique em **Sincronizar**, crie uma sala e envie o convite. O link comum abre o modo individual. O link da sala permite que até cinco pessoas, incluindo quem criou a sessão, compartilhem o fim do ciclo. Cada aba que aceita o convite ocupa uma vaga. O gato principal representa você, e os outros leitores aparecem na bancada. Clique em **Sala** para acenar, copiar o convite ou sair.

A presença exige internet. O serviço recebe identificadores aleatórios da sala e da aba, horários de atividade e acenos. Nenhuma tarefa, anotação ou cidade é enviada ao grupo. Após 60 segundos sem contato, a vaga expira. Os registros vencidos são removidos na próxima atualização do serviço. Compartilhe o link apenas com quem deseja convidar.

O relógio abre os cenários e a busca de cidades. O calendário distingue comemorações, feriados e pontos facultativos. Os temas acompanham a época do ano. Outubro traz o Halloween, dezembro começa com o Natal e o Ano Novo chega em 26 de dezembro.

## Quando a internet cai

Depois da primeira visita, confira em **Configurações** se os arquivos estão prontos para uso offline. O navegador pode abrir a página novamente enquanto mantiver o cache. O Pomodoro, as tarefas, os cenários, os sons e a faixa brasileira funcionam sem rede.

Se uma transmissão falhar, o player passa para a Bossa Lo-fi. Use **Tentar rádio** para voltar à estação. O clima e as transmissões ao vivo dependem de conexão.

## Privacidade

Um cookie registra a escolha de armazenamento por 180 dias. Com autorização, o navegador guarda as preferências, a cidade, as tarefas, as anotações e o progresso em armazenamento local. A recusa mantém as mudanças em memória apenas até fechar ou recarregar a página. A escolha pode ser revista em **Configurações**.

O cache offline contém arquivos públicos. Dados de estudo ficam no navegador e não são sincronizados entre domínios. A localização é opcional. Para consultar o clima, o site envia coordenadas aproximadas ao Open-Meteo. A conexão às rádios ocorre ao iniciar a reprodução.

## Desenvolvimento local

A aplicação usa HTML, CSS, Canvas 2D e Web Audio. Não há etapa de compilação. Na raiz do repositório, execute

```sh
python3 -m http.server 3000 --directory dist
```

Abra [localhost na porta 3000](http://localhost:3000/). O service worker requer HTTPS ou localhost. Ao alterar os arquivos publicados, atualize a versão do cache em `dist/sw.js` e confira a lista dos recursos.

| Arquivo | Responsabilidade |
| --- | --- |
| `dist/app.js` | Rádio, mixer, timer e tarefas |
| `dist/rio.js` e `dist/extras.js` | Cenários em pixel art, rotina do gato e convites |
| `dist/bossa.js` | Composição e síntese instrumental |
| `dist/clima.js` e `dist/calendario.js` | Horário, clima e eventos |
| `dist/privacy.js` | Escolha de armazenamento |
| `dist/sw.js` e `dist/offline.js` | Cache e recuperação de áudio |

## Presença entre dispositivos

A interface de salas fica em `dist/room.js` e os personagens em `dist/companions.js`. O serviço em `backend/index.js` é um Worker separado com SQLite via D1. Para hospedar uma instância própria, vincule o banco como `DB`, aplique o SQL de `backend/drizzle`, ajuste a lista de origens e configure `presenceURL` no cliente. A publicação estática serve apenas `dist`.

## Referências e créditos

O [calendário federal de 2026](https://www.gov.br/gestao/pt-br/assuntos/noticias/2025/dezembro/confira-o-calendario-oficial-de-feriados-nacionais-e-pontos-facultativos-em-2026) orienta a classificação de feriados e pontos facultativos. A cobertura de datas municipais é parcial. Consulte os [créditos dos dados, fontes e ícones](dist/creditos.txt) e as licenças incluídas em `dist`.
