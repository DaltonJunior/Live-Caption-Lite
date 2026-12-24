# Live Caption Lite

Aplicativo leve que mostra legendas ao vivo, em inglês, do que é falado no microfone e do som do computador. Tudo roda no próprio computador, sem enviar áudio nem texto para a internet.

**Situação:** em desenvolvimento. Por enquanto, o app mostra legendas ao vivo do som do computador. O microfone ainda não funciona.

## Tecnologias

- TypeScript
- Electron (janela e captura de áudio)
- sherpa-onnx (transcrição) com o modelo Kroko em inglês
- Vitest, ESLint e Prettier (testes e qualidade do código)

## Como rodar

É preciso ter o Node.js 24 ou mais novo.

```bash
npm install
npm start
```

### Modelo de transcrição

O modelo não fica no repositório, por ser grande (71 MB). Para baixar, rode na pasta do projeto:

```bash
mkdir modelos
curl -L -o modelos/kroko.tar.bz2 https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-streaming-zipformer-en-kroko-2025-08-06.tar.bz2
tar -xf modelos/kroko.tar.bz2 -C modelos
```

No final, deve existir a pasta `modelos/sherpa-onnx-streaming-zipformer-en-kroko-2025-08-06`.

## Como usar

1. Clique em **Start** e espere o botão mudar para **Stop**.
2. Toque um vídeo, uma aula ou uma chamada em inglês, em qualquer programa. A legenda aparece na janela.
3. Clique em **Stop** para parar de ouvir. O texto continua na tela.
4. Clique em **Clear** quando quiser limpar o texto. O app continua ouvindo, e o texto limpo não volta.

O áudio é transcrito na hora e nunca é gravado. O Electron só libera o som junto com a imagem da tela, por isso o app pede as duas coisas e desliga a imagem no mesmo instante, sem usá-la.

## Comandos

| Comando                        | O que faz                                                             |
| ------------------------------ | --------------------------------------------------------------------- |
| `npm start`                    | Compila e abre o app                                                  |
| `npm run medir`                | Transcreve um áudio de exemplo e mostra memória, processador e atraso |
| `npm run medir:com-aceleracao` | Faz a mesma medição usando a placa de vídeo                           |
| `npm test`                     | Roda os testes automatizados                                          |
| `npm run lint`                 | Procura erros e más práticas no código                                |
| `npm run formatar`             | Arruma a aparência do código                                          |
| `npm run verificar`            | Compila e roda todas as conferências de uma vez                       |

## Arquitetura

O app é um monolito modular: um programa só, dividido em partes com funções separadas.

| Pasta               | Função                                               |
| ------------------- | ---------------------------------------------------- |
| `src/principal`     | Abre o app e controla a janela                       |
| `src/audio`         | Capta o som do computador e descarta o silêncio      |
| `src/transcricao`   | Transforma o áudio em texto, em um processo separado |
| `src/medicao`       | Mede o desempenho, só durante o desenvolvimento      |
| `src/ponte`         | Define o que a janela pode pedir ao resto do app     |
| `src/janela`        | Tela que o usuário vê                                |
| `src/compartilhado` | Tipos usados por mais de uma parte                   |
| `testes`            | Testes automatizados                                 |
| `ferramentas`       | Scripts usados só no desenvolvimento                 |

## Créditos

- Modelo de transcrição: [Kroko ASR](https://huggingface.co/Banafo/Kroko-ASR), da Banafo. A licença dele é separada da licença do app.
- Áudio de exemplo: trecho do discurso de posse de John F. Kennedy, de 1961, em domínio público, obtido do projeto [whisper.cpp](https://github.com/ggml-org/whisper.cpp).
