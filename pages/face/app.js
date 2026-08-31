let tutorial = null;
let currentStep = 0;

const projectTitle =
document.getElementById(
    "projectTitle"
);

const sidebar =
document.getElementById(
    "sidebar"
);

const content =
document.getElementById(
    "content"
);

const progressBar =
document.getElementById(
    "progressBar"
);

async function loadTutorial(file) {

    try {

        const response =
        await fetch(file);

        const text =
        await response.text();

        tutorial =
        parseTutorial(text);

        projectTitle.innerText =
        tutorial.title;

        currentStep = 0;

        render();

    }
    catch(error) {

        console.error(error);

        content.innerHTML =
        "<h2>Failed to load tutorial.</h2>";

    }

}

function parseTutorial(text) {

    const sections =
    text.split(
        /\n\s*===\s*\n/
    );

    const header =
    sections.shift();

    const tutorial = {

        title:
        getValue(
            header,
            "TITLE="
        ),

        difficulty:
        getValue(
            header,
            "DIFFICULTY="
        ),

        duration:
        getValue(
            header,
            "DURATION="
        ),

        steps: []

    };

    sections.forEach(
        section => {

            section =
            section.trim();

            if(!section) {
                return;
            }

            const lines =
            section.split("\n");

            const stepTitle =
            lines[0]
            .replace(
                "STEP=",
                ""
            )
            .trim();

            const body =
            lines
            .slice(1)
            .join("\n");

            tutorial.steps.push({

                title:
                stepTitle,

                content:
                parseContent(
                    body
                )

            });

        }
    );

    return tutorial;

}

function getValue(
    text,
    key
) {

    const line =
    text
    .split("\n")
    .find(
        line =>
        line.startsWith(key)
    );

    return line
        ? line
            .replace(
                key,
                ""
            )
            .trim()
        : "";

}

function parseContent(text) {

    text =
    text.replace(
        /\[CODE\]([\s\S]*?)\[\/CODE\]/gi,
        (_, code) => {

            return `
<div class="code-block">
<pre>${escapeHTML(code.trim())}</pre>
</div>
`;

        }
    );

    text =
    text.replace(
        /\[IMAGE\]([\s\S]*?)\[\/IMAGE\]/gi,
        (_, src) => {

            return `
<img
class="tutorial-image"
src="${src.trim()}"
alt="tutorial image">
`;

        }
    );

    text =
    text.replace(
        /\[LIST\]([\s\S]*?)\[\/LIST\]/gi,
        (_, items) => {

            const listItems =
            items
            .trim()
            .split("\n")
            .filter(
                item =>
                item.trim()
            )
            .map(
                item =>
                `<li>${item.trim()}</li>`
            )
            .join("");

            return `
<ul class="tutorial-list">
${listItems}
</ul>
`;

        }
    );

    const blocks =
    text
    .split(/\n\s*\n/);

    let html = "";

    blocks.forEach(
        block => {

            block =
            block.trim();

            if(!block) {
                return;
            }

            if(
                block.startsWith("<")
            ) {

                html += block;

            }
            else {

                html += `
<p>${block}</p>
`;

            }

        }
    );

    return html;

}

function escapeHTML(str) {

    return str
    .replace(
        /&/g,
        "&amp;"
    )
    .replace(
        /</g,
        "&lt;"
    )
    .replace(
        />/g,
        "&gt;"
    );

}

function render() {

    renderSidebar();

    renderContent();

    renderProgress();

}

function renderSidebar() {

    sidebar.innerHTML = "";

    tutorial.steps.forEach(
        (step,index) => {

            const item =
            document.createElement(
                "div"
            );

            item.className =
            "sidebar-item";

            if(
                index === currentStep
            ) {

                item.classList.add(
                    "active"
                );

            }

            item.innerText =
            step.title;

            item.onclick =
            () => {

                currentStep =
                index;

                render();

            };

            sidebar.appendChild(
                item
            );
            item.innerHTML =
`
<span class="step-number">
${index + 1}
</span>

<span>
${step.title}
</span>
`;

        }
    );

}

function renderContent() {

    content.innerHTML =
    tutorial.steps[
        currentStep
    ].content;

}

function renderProgress() {

    const percent =
    tutorial.steps.length > 1
    ?
    (
        currentStep /
        (
            tutorial.steps.length - 1
        )
    ) * 100
    :
    100;

    progressBar.style.width =
    percent + "%";

}

document
.getElementById(
    "nextBtn"
)
.onclick = () => {

    if(
        currentStep <
        tutorial.steps.length - 1
    ) {

        currentStep++;

        render();

    }

};

document
.getElementById(
    "prevBtn"
)
.onclick = () => {

    if(
        currentStep > 0
    ) {

        currentStep--;

        render();

    }

};

document
.addEventListener(
    "keydown",
    e => {

        if(
            e.key ===
            "ArrowRight"
        ) {

            document
            .getElementById(
                "nextBtn"
            )
            .click();

        }

        if(
            e.key ===
            "ArrowLeft"
        ) {

            document
            .getElementById(
                "prevBtn"
            )
            .click();

        }

    }
);

loadTutorial(
    "tutorial.txt"
);