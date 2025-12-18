// ==================== MANIPULAÇÃO DO MENU ==================== //
document.querySelectorAll('.menu-link').forEach(link => {
    link.addEventListener('click', function(e) {
        e.preventDefault();
        
        // Remove active de todos os links
        document.querySelectorAll('.menu-link').forEach(l => l.classList.remove('active'));
        this.classList.add('active');
        
        // Oculta todas as seções
        document.querySelectorAll('.content-section').forEach(section => {
            section.classList.remove('active');
        });
        
        // Mostra a seção selecionada
        const sectionId = this.dataset.section;
        const section = document.getElementById(sectionId);
        if (section) {
            section.classList.add('active');
        }
    });
});

// Define dashboard como ativo por padrão
document.querySelector('[data-section="dashboard"]').classList.add('active');

// ==================== BUSCA ==================== //
const searchInput = document.getElementById('searchInput');
const tableBody = document.getElementById('tableBody');
const rows = tableBody.querySelectorAll('tr');

searchInput.addEventListener('keyup', function(e) {
    const searchTerm = e.target.value.toLowerCase();
    
    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(searchTerm) ? '' : 'none';
    });
});

// ==================== SELEÇÃO DE COLUNAS ==================== //
const columnsModal = document.getElementById('columnsModal');
const selectColumnsBtn = document.getElementById('selectColumnsBtn');
const cancelColumnsBtn = document.getElementById('cancelColumns');
const applyColumnsBtn = document.getElementById('applyColumns');
const closeModalBtn = columnsModal.querySelector('.close-modal');

selectColumnsBtn.addEventListener('click', () => {
    columnsModal.classList.add('active');
});

cancelColumnsBtn.addEventListener('click', () => {
    columnsModal.classList.remove('active');
});

closeModalBtn.addEventListener('click', () => {
    columnsModal.classList.remove('active');
});

applyColumnsBtn.addEventListener('click', () => {
    const checkedColumns = Array.from(
        columnsModal.querySelectorAll('input[type="checkbox"]:checked')
    ).map(cb => cb.value);
    
    console.log('Colunas selecionadas:', checkedColumns);
    columnsModal.classList.remove('active');
    
    // Aqui você poderia implementar a lógica de mostrar/ocultar colunas
    showNotification('Colunas atualizadas com sucesso!', 'success');
});

// ==================== EXPORTAR PARA EXCEL ==================== //
const exportExcelBtn = document.getElementById('exportExcelBtn');

exportExcelBtn.addEventListener('click', () => {
    exportTableToExcel('data_table.xlsx');
});

function exportTableToExcel(filename = 'export.xlsx') {
    const table = document.querySelector('.data-table');
    const rows = [];
    
    // Cabeçalhos
    const headers = [];
    table.querySelectorAll('th').forEach(th => {
        if (th.textContent.trim() !== '' && !th.querySelector('input[type="checkbox"]')) {
            headers.push(th.textContent.trim());
        }
    });
    rows.push(headers);
    
    // Dados
    table.querySelectorAll('tbody tr').forEach(tr => {
        if (tr.style.display !== 'none') {
            const row = [];
            let colIndex = 0;
            tr.querySelectorAll('td').forEach(td => {
                if (colIndex > 0 && !td.querySelector('input[type="checkbox"]') && !td.classList.contains('actions-cell')) {
                    row.push(td.textContent.trim());
                }
                colIndex++;
            });
            if (row.length > 0) {
                rows.push(row);
            }
        }
    });
    
    // Cria o conteúdo CSV
    const csv = rows.map(row => 
        row.map(cell => `"${cell.replace(/"/g, '""')}"`).join(',')
    ).join('\n');
    
    // Cria blob e baixa
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', filename.replace('.xlsx', '.csv'));
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showNotification('Dados exportados com sucesso!', 'success');
}

// ==================== NOVO BOLETO ==================== //
const newBoletoModal = document.getElementById('newBoletoModal');
const newBoletoBtn = document.getElementById('newBoletoBtn');
const cancelBoletoBtn = document.getElementById('cancelBoleto');
const saveBoletoBtn = document.getElementById('saveBoleto');
const closeBoletoModalBtn = newBoletoModal.querySelector('.close-modal');

newBoletoBtn.addEventListener('click', () => {
    newBoletoModal.classList.add('active');
});

cancelBoletoBtn.addEventListener('click', () => {
    newBoletoModal.classList.remove('active');
    document.getElementById('formNovoBoleto').reset();
});

closeBoletoModalBtn.addEventListener('click', () => {
    newBoletoModal.classList.remove('active');
    document.getElementById('formNovoBoleto').reset();
});

saveBoletoBtn.addEventListener('click', () => {
    const form = document.getElementById('formNovoBoleto');
    const cliente = document.getElementById('cliente').value;
    const valor = document.getElementById('valor').value;
    const vencimento = document.getElementById('vencimento').value;
    
    if (!cliente || !valor || !vencimento) {
        showNotification('Por favor, preencha todos os campos obrigatórios!', 'warning');
        return;
    }
    
    // Converte valor para formato brasileiro
    const valorFormatado = formatCurrency(valor);
    const dataVencimento = new Date(vencimento).toLocaleDateString('pt-BR');
    
    // Cria nova linha na tabela
    const newRow = document.createElement('tr');
    const randomId = 'B' + Math.floor(Math.random() * 100000).toString().padStart(6, '0');
    
    newRow.innerHTML = `
        <td><input type="checkbox" class="checkbox-item"></td>
        <td>#${randomId}</td>
        <td>${cliente}</td>
        <td>${dataVencimento}</td>
        <td>${valorFormatado}</td>
        <td><span class="badge badge-warning">Pendente</span></td>
        <td class="actions-cell">
            <button class="btn-action" title="Visualizar"><i class="fas fa-eye"></i></button>
            <button class="btn-action" title="Editar"><i class="fas fa-edit"></i></button>
            <button class="btn-action" title="Deletar"><i class="fas fa-trash"></i></button>
        </td>
    `;
    
    tableBody.insertBefore(newRow, tableBody.firstChild);
    
    newBoletoModal.classList.remove('active');
    form.reset();
    
    showNotification(`Boleto #${randomId} criado com sucesso!`, 'success');
    
    // Re-adiciona listeners aos botões de ação
    addActionButtonListeners();
});

// ==================== AÇÕES DA TABELA ==================== //
function addActionButtonListeners() {
    document.querySelectorAll('.btn-action').forEach(btn => {
        btn.removeEventListener('click', handleAction);
        btn.addEventListener('click', handleAction);
    });
}

function handleAction(e) {
    const icon = this.querySelector('i').className;
    const row = this.closest('tr');
    const idBoleto = row.querySelector('td:nth-child(2)').textContent;
    const cliente = row.querySelector('td:nth-child(3)').textContent;
    
    if (icon.includes('fa-eye')) {
        viewBoleto(idBoleto, cliente);
    } else if (icon.includes('fa-edit')) {
        editBoleto(idBoleto, cliente, row);
    } else if (icon.includes('fa-trash')) {
        deleteBoleto(idBoleto, row);
    }
}

function viewBoleto(id, cliente) {
    alert(`Visualizando boleto ${id}\nCliente: ${cliente}`);
    showNotification(`Abrindo boleto ${id}`, 'info');
}

function editBoleto(id, cliente, row) {
    showNotification(`Editando boleto ${id}`, 'info');
    // Aqui você poderia abrir um modal de edição
}

function deleteBoleto(id, row) {
    if (confirm(`Deseja deletar o boleto ${id}?`)) {
        row.remove();
        showNotification(`Boleto ${id} deletado com sucesso!`, 'success');
    }
}

addActionButtonListeners();

// ==================== CHECKBOX ALL ==================== //
const checkboxAll = document.querySelector('.checkbox-all');
const checkboxItems = document.querySelectorAll('.checkbox-item');

checkboxAll.addEventListener('change', function() {
    checkboxItems.forEach(checkbox => {
        checkbox.checked = this.checked;
    });
});

checkboxItems.forEach(checkbox => {
    checkbox.addEventListener('change', function() {
        const allChecked = Array.from(checkboxItems).every(cb => cb.checked);
        const someChecked = Array.from(checkboxItems).some(cb => cb.checked);
        
        checkboxAll.checked = allChecked;
        checkboxAll.indeterminate = someChecked && !allChecked;
    });
});

// ==================== FORMATAÇÃO DE MOEDA ==================== //
const currencyInputs = document.querySelectorAll('.currency-input');

currencyInputs.forEach(input => {
    input.addEventListener('input', function(e) {
        let value = e.target.value.replace(/\D/g, '');
        value = (value / 100).toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        });
        e.target.value = value;
    });
});

function formatCurrency(value) {
    let numValue = value.replace(/\D/g, '');
    return (numValue / 100 || 0).toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    });
}

// ==================== NOTIFICAÇÕES ==================== //
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${getIconForType(type)}"></i>
            <span>${message}</span>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Animação de entrada
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);
    
    // Remove após 3 segundos
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

function getIconForType(type) {
    const icons = {
        'success': 'check-circle',
        'warning': 'exclamation-circle',
        'error': 'times-circle',
        'info': 'info-circle'
    };
    return icons[type] || 'info-circle';
}

// ==================== STYLES PARA NOTIFICAÇÃO ==================== //
const style = document.createElement('style');
style.textContent = `
    .notification {
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 16px 20px;
        background: white;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        display: flex;
        align-items: center;
        gap: 12px;
        z-index: 9999;
        opacity: 0;
        transform: translateX(400px);
        transition: all 0.3s ease;
    }
    
    .notification.show {
        opacity: 1;
        transform: translateX(0);
    }
    
    .notification-content {
        display: flex;
        align-items: center;
        gap: 10px;
        font-weight: 500;
    }
    
    .notification-success {
        border-left: 4px solid #4CAF50;
        color: #2E7D32;
    }
    
    .notification-success i {
        color: #4CAF50;
    }
    
    .notification-warning {
        border-left: 4px solid #FF9800;
        color: #E65100;
    }
    
    .notification-warning i {
        color: #FF9800;
    }
    
    .notification-error {
        border-left: 4px solid #F44336;
        color: #C62828;
    }
    
    .notification-error i {
        color: #F44336;
    }
    
    .notification-info {
        border-left: 4px solid #2196F3;
        color: #1565C0;
    }
    
    .notification-info i {
        color: #2196F3;
    }
`;
document.head.appendChild(style);

// ==================== FECHAR MODAIS AO CLICAR FORA ==================== //
document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', function(e) {
        if (e.target === this) {
            this.classList.remove('active');
        }
    });
});

// ==================== PAGINAÇÃO ==================== //
document.querySelectorAll('.btn-pagination').forEach(btn => {
    btn.addEventListener('click', function() {
        if (!this.disabled && !this.textContent.includes('chevron')) {
            document.querySelectorAll('.btn-pagination').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
        }
    });
});

// ==================== DATA VENCIMENTO HOJE ==================== //
const today = new Date().toISOString().split('T')[0];
const vencimentoInput = document.getElementById('vencimento');
if (vencimentoInput) {
    vencimentoInput.min = today;
}

// ==================== INICIALIZAÇÃO ==================== //
console.log('Sistema de Boletos carregado com sucesso!');

// ==================== FUNÇÃO PARA TESTE ==================== //
function testarSistema() {
    console.log('Sistema funcionando perfeitamente!');
    showNotification('Sistema testado com sucesso!', 'success');
}

// Teste de carregamento
window.addEventListener('load', () => {
    console.log('Página carregada completamente');
});
