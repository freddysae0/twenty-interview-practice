# Twenty Interview Practice: Bug Squash

Un ejercicio de entrevista técnica de **backend con TypeScript** al estilo *bug squash*: no partes de cero, sino de un código grande, real y que no conoces, y tienes que encontrar por qué fallan unos tests.

El código es [Twenty](https://github.com/twentyhq/twenty), un CRM open source (NestJS, TypeORM, GraphQL, ~20.000 commits). Sobre su historia real se ha añadido una **trama ficticia**: unos cuantos commits de personas inventadas que, a lo largo de un año, fueron dejando bugs que hoy rompen la rama `main`.

> **Este repositorio no está afiliado a Twenty.** Es una versión modificada para practicar, distribuida bajo la misma licencia (ver [Licencia](#licencia)). Los bugs están puestos a propósito: no uses este código en producción. El README original de Twenty está en [`README.twenty.md`](./README.twenty.md).

---

## La situación

Es lunes por la mañana. El CI de `main` lleva varios días en rojo y nadie sabe muy bien por qué: **hay 3 tests unitarios del servidor que fallan**. Te ha tocado a ti.

Tu trabajo:

1. Hacer que los 3 tests vuelvan a pasar **arreglando el código**, no los tests.
2. Entender **qué pasó**: quién introdujo cada bug, cuándo, con qué intención y por qué nadie se dio cuenta.

No hace falta conocer Twenty. Todo lo que necesitas está en el código y en la historia de Git.

## Reglas

- **Tiempo:** 60-90 minutos. Lo importante no es acabarlo todo, sino avanzar con método y explicarlo.
- Puedes usar cualquier herramienta de tu máquina: editor, debugger, `grep`, Git, la documentación de las librerías.
- **No compares con el repositorio original de Twenty** ni busques sus commits en GitHub: te daría las respuestas sin el ejercicio.
- Si lo haces en una entrevista de verdad, **piensa en voz alta**: cómo razonas cuenta tanto como el resultado.

## Preparación

Necesitas **Node 26** (el repo exige `^26.5.1`), **Yarn 4** y unos 15 GB libres. No hace falta base de datos ni Docker: los tests del ejercicio son unitarios.

```bash
git clone https://github.com/freddysae0/twenty-interview-practice.git
cd twenty-interview-practice
npm install -g corepack   # Node 26 ya no trae Corepack de serie
corepack enable
yarn install
```

> El clon pesa unos 4 GB porque incluye toda la historia, y la necesitas para el ejercicio: no uses `--depth`. La instalación puede tardar 15-20 minutos la primera vez.

> **Windows:** Twenty no compila en Windows nativo. Usa **WSL2** (Ubuntu) y clona el repo dentro de Linux, no en `/mnt/c`.

El monorepo tiene muchos paquetes, pero el ejercicio solo usa el servidor (`packages/twenty-server`) y las tres librerías internas que importan sus tests. Compílalas una vez (tarda menos de un minuto):

```bash
npx nx run-many -t build -p twenty-shared twenty-emails twenty-client-sdk
```

Después ejecuta los tests unitarios de la zona del servidor donde está el problema, la **sincronización de email y calendario** y la creación automática de contactos:

```bash
cd packages/twenty-server
npx jest --config ./jest.config.mjs \
  src/modules/messaging src/modules/calendar src/modules/contact-creation-manager \
  src/modules/blocklist src/modules/connected-account src/modules/match-participant
```

Si todo está bien instalado, verás **3 tests fallando** de unos 1.200, y el resto en verde. Ese es tu punto de partida.

> Para ejecutar un solo archivo de test: `npx jest --config ./jest.config.mjs <ruta-del-spec>`. Si tu máquina va justa de memoria, añade `--maxWorkers=2`.

---

## Cómo abordarlo

No hay una única forma de resolverlo, pero estos pasos son los que suelen funcionar en un código que no conoces.

### 1. Reproduce y lee el fallo

- Lee el mensaje entero de cada test que falla: **valor esperado frente al obtenido**, archivo y línea.
- Antes de tocar nada, escribe en una frase qué comportamiento espera cada test.

### 2. Entiende qué protege el test

- Abre el archivo de test y lee también los tests que **sí** pasan: describen el contrato de la función.
- Pregúntate qué significa para un usuario del CRM: ¿qué vería mal si este bug llegara a producción?

### 3. Ve al código y prueba tus hipótesis

- Localiza la función que se está probando y léela despacio.
- Formula una hipótesis concreta ("con esta entrada, esta línea devuelve X") y compruébala: con un `console.log`, con el debugger o ejecutando la función con esa entrada.
- Ojo: los tests del servidor tienen `silent: true` en `jest.config.mjs`, así que los `console.log` no se ven salvo que ejecutes jest con `--silent=false` (ver la [chuleta](#chuleta-de-herramientas)).
- Mira de dónde vienen las constantes y los helpers que usa. Que algo se llame de una forma no significa que sea eso.

### 4. Haz arqueología con Git

El código te dice **qué** está mal; la historia te dice **por qué** está así. Tienes los comandos de Git en la [chuleta](#chuleta-de-herramientas).

Preguntas que conviene hacerse:

- **El último que tocó una línea no tiene por qué ser quien rompió algo.** Sigue tirando del hilo.
- Mira también la historia **del archivo de test**: si el código cambió hace meses, ¿por qué el test falla justo ahora?
- Lee los mensajes de commit enteros. ¿Qué intentaba conseguir esa persona? ¿Qué suposición hizo?

### 5. Arregla respetando la intención

- Antes de revertir un cambio, entiende por qué se hizo. Un buen arreglo cumple el requisito original **y** tiene en cuenta el objetivo del cambio que lo rompió (por ejemplo, si se hizo por rendimiento).
- No modifiques los tests para que pasen.
- Vuelve a ejecutar la batería completa de la preparación: arreglar un test rompiendo otro no cuenta.

### 6. Cuéntalo

Para cada bug, escribe un mini postmortem de 4-5 líneas:

- **Qué fallaba**, con un ejemplo concreto de entrada y salida.
- **Causa raíz**: el commit, quién, cuándo y qué suposición equivocada había detrás.
- **Por qué no se detectó**, o por qué se detectó tan tarde.
- **Cómo evitarlo** la próxima vez: un test, una regla de lint, un proceso…

---

## Chuleta de herramientas

No hace falta saberse nada de memoria: esto es un recordatorio de la sintaxis. Usa la que te resulte cómoda.

### Tests (jest)

Desde `packages/twenty-server`:

| Para… | Comando |
|---|---|
| Ejecutar la batería del ejercicio | el comando de la [preparación](#preparación) |
| Ejecutar un solo archivo de test | `npx jest --config ./jest.config.mjs <ruta-del-spec>` |
| Ejecutar un solo test por su nombre | `npx jest --config ./jest.config.mjs <ruta-del-spec> -t '<parte del nombre>'` |
| Ver tus `console.log` (la config los silencia) | añade `--silent=false` |
| Repetir los tests al guardar | añade `--watch` |
| Ver el nombre de cada test | añade `--verbose` |

### Depurar

| Para… | Cómo |
|---|---|
| Parar la ejecución en una línea | escribe `debugger;` en el código o pon un punto de ruptura en VS Code |
| Lanzar jest con el depurador de VS Code | abre una **JavaScript Debug Terminal** (paleta de comandos, `Ctrl+Shift+P`) y ejecuta ahí el comando de jest, añadiendo `--runInBand` |
| Imprimir valores sin depurador | `console.log(...)` y ejecuta jest con `--silent=false` |

### Moverse por el código (VS Code)

| Para… | Atajo |
|---|---|
| Abrir un archivo por nombre | `Ctrl+P` |
| Buscar texto en todo el proyecto | `Ctrl+Shift+F` |
| Ir a la definición de una función o constante | `F12` |
| Ver dónde se usa algo | `Shift+F12` |
| Buscar desde la terminal | `grep -rn '<texto>' packages/twenty-server/src` |

### Historia (Git)

| Pregunta | Comando |
|---|---|
| ¿Quién tocó por última vez cada línea? | `git blame <archivo>` |
| Solo unas líneas concretas | `git blame -L <desde>,<hasta> <archivo>` |
| ¿Qué había antes de ese commit? | `git blame <sha>^ -- <archivo>` |
| Historia completa de una función | `git log -L :<nombreFunción>:<archivo>` |
| ¿Cuándo apareció o desapareció un texto? | `git log -S '<texto>' -- <archivo>` |
| Todos los cambios de un archivo, con diff | `git log -p --follow -- <archivo>` |
| Historia de un archivo en una línea por commit | `git log --format='%h %ad %an \| %s' --date=short -- <archivo>` |
| Qué cambió un commit y su mensaje completo | `git show <sha>` |
| Cómo era un archivo en un commit concreto | `git show <sha>:<ruta-del-archivo>` |
| Qué ha hecho una persona | `git log --author='<nombre>' --format='%h %ad \| %s' --date=short` |
| Qué cambió entre dos commits en un archivo | `git diff <sha1> <sha2> -- <archivo>` |

> Pon siempre la ruta del archivo (`-- <archivo>`) en `git log`: el repositorio tiene miles de commits y sin ruta los comandos tardan mucho más.

---

## Qué se valora

- **Avanzar con método**: hipótesis, comprobación, siguiente paso. No hace falta resolverlo todo para hacerlo bien.
- **Usar bien las herramientas**: debugger, Git, búsqueda en el código.
- **Encontrar la causa raíz**, no solo tapar el síntoma.
- **Arreglos mínimos y correctos**, que no rompan otra cosa.
- **Comunicación**: que alguien que no estaba pueda entender qué pasó leyendo tu explicación.

## Pistas

Ábrelas solo si llevas un rato atascado.

<details>
<summary>Pista 1: por dónde empezar</summary>

Los tres bugs son independientes. Empieza por el test cuyo mensaje de error entiendas mejor y deja los demás para después.

</details>

<details>
<summary>Pista 2: si el código parece correcto</summary>

Desconfía de los nombres y de las suposiciones: ¿qué valores reales llegan a esa función en producción, y no solo en los tests? Busca qué entrada concreta hace fallar el test y sigue ese valor línea a línea, comprobando qué vale de verdad cada variable y cada constante.

</details>

<details>
<summary>Pista 3: si Git no te lleva a ningún sitio</summary>

`git blame` solo enseña el último cambio de cada línea. Si ese commit parece inofensivo, mira qué había justo antes con `git blame <sha>^ -- <archivo>` o usa `git log -L`. Y revisa la historia del archivo de test, no solo la del código.

</details>

---

## Licencia

Twenty se distribuye bajo **AGPL-3.0** (ver [`LICENSE`](./LICENSE)); algunos archivos marcados como enterprise tienen su propia licencia comercial, y se mantienen tal cual. Este repositorio es una **versión modificada**: los cambios respecto al original son los commits de la trama ficticia (autores con emails `@example.com`) y este README. Todo el resto del código y de la historia pertenece a sus autores originales.

Twenty es una marca de Twenty.com PBC. Este proyecto no está patrocinado ni respaldado por ellos.
