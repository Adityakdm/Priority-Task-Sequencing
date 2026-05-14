#include <stdio.h>
#include <stdlib.h>
#include <string.h>


typedef struct {
    char id[10];
    int deadline;
    int profit;
} Task;


int compare(const void *a, const void *b) {
    Task *task1 = (Task *)a;
    Task *task2 = (Task *)b;
    
    return (task2->profit - task1->profit);
}

int main() {
    int n, i, j;
    
    printf("--- Task Deadline Profit Maximizer (Job Sequencing) ---\n\n");
    
    printf("Enter number of tasks: ");
    if(scanf("%d", &n) != 1 || n <= 0) {
        printf("Invalid number of tasks.\n");
        return 1;
    }
    
    Task tasks[n]; 
    int max_deadline = 0;
    
    printf("Enter Task details (ID Deadline Profit):\n");
    for (i = 0; i < n; i++) {
        scanf("%s %d %d", tasks[i].id, &tasks[i].deadline, &tasks[i].profit);
        
        // Find the maximum deadline to size our time slots array
        if (tasks[i].deadline > max_deadline) {
            max_deadline = tasks[i].deadline;
        }
    }
    
    
     
    
    qsort(tasks, n, sizeof(Task), compare);
    
    printf("\n--- Step-by-Step Process ---\n");
    printf("\n1. Tasks sorted in descending order of profit:\n");
    printf("%-10s %-10s %-10s\n", "Task ID", "Deadline", "Profit");
    for (i = 0; i < n; i++) {
        printf("%-10s %-10d %-10d\n", tasks[i].id, tasks[i].deadline, tasks[i].profit);
    }
    
    
    int slots[n];           
    int is_slot_filled[n];  
    
    
    for (i = 0; i < n; i++) {
        is_slot_filled[i] = 0;
        slots[i] = -1;
    }
    
    int total_profit = 0;
    int is_task_selected[n]; 
    
    for (i = 0; i < n; i++) {
        is_task_selected[i] = 0; 
    }
    
    printf("\n2. Slot Allocation:\n");
    
   
    for (i = 0; i < n; i++) {
        
        int latest_possible_slot = (tasks[i].deadline - 1 < n - 1) ? tasks[i].deadline - 1 : n - 1;
        
        for (j = latest_possible_slot; j >= 0; j--) {
            
            if (!is_slot_filled[j]) {
                slots[j] = i;              
                is_slot_filled[j] = 1;     
                total_profit += tasks[i].profit; 
                is_task_selected[i] = 1;   
                
                printf("Task %s assigned to Slot %d\n", tasks[i].id, j + 1);
                break; 
            }
        }
        
        
        if (!is_task_selected[i]) {
             printf("Task %s skipped (No slots available before deadline)\n", tasks[i].id);
        }
    }
    
    printf("\n--- Final Results ---\n\n");
    
    
    printf("Selected Tasks (in order of execution):\n");
    int first_print = 1;
    for (i = 0; i < n; i++) {
        if (is_slot_filled[i]) {
            if (!first_print) printf(", ");
            printf("%s -> Slot %d", tasks[slots[i]].id, i + 1);
            first_print = 0;
        }
    }
    printf("\n\n");
    
    
    printf("Rejected Tasks:\n");
    first_print = 1;
    for (i = 0; i < n; i++) {
        if (!is_task_selected[i]) {
            if (!first_print) printf(", ");
            printf("%s", tasks[i].id);
            first_print = 0;
        }
    }
    if (first_print) printf("None"); 
    printf("\n\n");
    
   
    printf("Total Profit: %d\n", total_profit);
    printf("\n");
    
    

    return 0;
}
