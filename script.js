
const taskForm = document.getElementById('task-form');
const tasksTbody = document.getElementById('tasks-tbody');
const taskCountSpan = document.getElementById('task-count');
const runBtn = document.getElementById('run-algo-btn');
const resetBtn = document.getElementById('reset-btn');

const slotsContainer = document.getElementById('slots-container');
const resultsContainer = document.getElementById('results-container');
const totalProfitDisplay = document.getElementById('total-profit-display');
const acceptedList = document.getElementById('accepted-list');
const rejectedList = document.getElementById('rejected-list');


let tasks = [];
let isRunning = false;


const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));


taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (isRunning) return;

    const id = document.getElementById('taskId').value;
    const deadline = parseInt(document.getElementById('taskDeadline').value);
    const profit = parseInt(document.getElementById('taskProfit').value);

    
    if (deadline < 1 || profit < 0) {
        alert("Deadline must be >= 1 and Profit >= 0");
        return;
    }

    tasks.push({ id, deadline, profit });
    renderTasksTable();
    taskForm.reset();
    document.getElementById('taskId').focus();
});


function deleteTask(index) {
    if (isRunning) return;
    tasks.splice(index, 1);
    renderTasksTable();
}


function renderTasksTable() {
    tasksTbody.innerHTML = '';
    tasks.forEach((task, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${task.id}</strong></td>
            <td>${task.deadline}</td>
            <td>${task.profit}</td>
            <td>
                <button class="btn del-btn" onclick="deleteTask(${index})">Remove</button>
            </td>
        `;
        tasksTbody.appendChild(tr);
    });

    taskCountSpan.innerText = tasks.length;
    runBtn.disabled = tasks.length === 0;
}


resetBtn.addEventListener('click', () => {
    if (isRunning) return;
    tasks = [];
    renderTasksTable();
    resetVisualization();
});

function resetVisualization() {
    slotsContainer.innerHTML = '';
    resultsContainer.classList.add('hidden');
    totalProfitDisplay.innerText = '0';
    acceptedList.innerHTML = '';
    rejectedList.innerHTML = '';
}


runBtn.addEventListener('click', async () => {
    if (tasks.length === 0 || isRunning) return;
    
    isRunning = true;
    runBtn.disabled = true;
    resetBtn.disabled = true;
    document.querySelectorAll('.del-btn').forEach(b => b.disabled = true);
    document.getElementById('taskId').disabled = true;
    document.getElementById('taskDeadline').disabled = true;
    document.getElementById('taskProfit').disabled = true;
    taskForm.querySelector('button[type="submit"]').disabled = true;

    resetVisualization();

    
    await sleep(400);
    let sortedTasks = [...tasks].sort((a, b) => b.profit - a.profit);
    tasks = sortedTasks;
    renderTasksTable();
    await sleep(600);

    
    let maxDeadline = Math.max(...sortedTasks.map(t => t.deadline));
    let slots = new Array(maxDeadline).fill(null);
    let slotDivs = [];

    for (let i = 0; i < maxDeadline; i++) {
        const wrapper = document.createElement('div');
        wrapper.className = 'slot-wrapper';

        const label = document.createElement('div');
        label.className = 'slot-label';
        label.innerText = `Slot ${i + 1}`;
        
        const slot = document.createElement('div');
        slot.className = 'slot';
        slot.id = `slot-${i}`;

        wrapper.appendChild(label);
        wrapper.appendChild(slot);
        slotsContainer.appendChild(wrapper);
        slotDivs.push(slot);
    }
    await sleep(800);

   
    let totalProfit = 0;
    let accepted = [];
    let rejected = [];

    const rows = tasksTbody.querySelectorAll('tr');

    for (let i = 0; i < sortedTasks.length; i++) {
        let task = sortedTasks[i];
        
        rows.forEach(r => r.style.backgroundColor = '');
        rows[i].style.backgroundColor = '#fff3cd'; 
        await sleep(600);

        let placed = false;
        
        
        let latestPossible = Math.min(task.deadline, maxDeadline) - 1;

        for (let j = latestPossible; j >= 0; j--) {
            slotDivs[j].classList.add('checking');
            await sleep(400);

            if (slots[j] === null) {
               
                slots[j] = task;
                slotDivs[j].classList.remove('checking');
                slotDivs[j].classList.add('filled');
                slotDivs[j].innerHTML = `<span class="task-id">${task.id}</span>`;
                
                totalProfit += task.profit;
                accepted.push(task);
                placed = true;
                await sleep(600);
                break;
            } else {
                
                slotDivs[j].classList.remove('checking');
            }
        }

        if (!placed) {
            rejected.push(task);
            await sleep(400);
        }
    }

    
    rows.forEach(r => r.style.backgroundColor = '');

    
    resultsContainer.classList.remove('hidden');
    totalProfitDisplay.innerText = totalProfit;

    accepted.forEach(t => {
        let li = document.createElement('li');
        li.innerText = t.id;
        acceptedList.appendChild(li);
    });

    if (rejected.length === 0) {
        rejectedList.innerHTML = '<li>None</li>';
    } else {
        rejected.forEach(t => {
            let li = document.createElement('li');
            li.innerText = t.id;
            rejectedList.appendChild(li);
        });
    }

    
    isRunning = false;
    runBtn.disabled = false;
    resetBtn.disabled = false;
    document.querySelectorAll('.del-btn').forEach(b => b.disabled = false);
    document.getElementById('taskId').disabled = false;
    document.getElementById('taskDeadline').disabled = false;
    document.getElementById('taskProfit').disabled = false;
    taskForm.querySelector('button[type="submit"]').disabled = false;
});
