# MATLAB

## Vectors and matrices

### Create vectors and matrices
verb: create
search: zeros, ones, eye, linspace, colon
```
v = [1 2 3];              % row
c = [1; 2; 3];            % column
A = [1 2; 3 4];
r = 0:{{0.5}}:{{5}};      % start:step:end
x = linspace({{0}}, {{1}}, 100);
zeros({{3}}, {{4}}), ones(2), eye(3), rand(2, 3)
```
A semicolon at the end hides the output.

### Take elements, rows and columns
verb: select
search: indexing, end, logical, find
```
A(2, 1)                % row 2, column 1 (counting starts at 1)
A(:, 2)                % second column
A(end, :)              % last row
v(v > {{1}})           % logical indexing
idx = find(v > 1);
size(A), numel(A), length(v)
```

### Compute with matrices
verb: compute
search: element-wise, transpose, sum, max, linear system
```
A * B                  % matrix product
A .* B, A ./ B, v .^ 2 % element by element
A'                     % transpose
x = A \ b;             % solve A x = b (least squares if not square)
sum(v), mean(v), [m, i] = max(v);
[V, D] = eig(A);
```

## Programming

### Write loops and conditions
verb: loop
search: for, while, if, end
```
for i = 1:{{n}}
    if mod(i, 2) == 0
        continue
    elseif i > 10
        break
    end
end
while {{err > 1e-6}}
    err = err / 2;
end
```

### Write a function
verb: define
search: function, return values, anonymous
```
function [s, p] = {{sumprod}}(a, b)
    s = a + b;
    p = a * b;
end

f = @(x) x.^2 - 2;       % anonymous function
```
Save a function in a file with the same name, or at the end of a script.

### Print values
verb: inspect
search: disp, fprintf, sprintf, input
```
disp({{x}})
fprintf('%s = %.3f\n', {{'x'}}, {{x}});
n = input('Give a number: ');
```

## Plot

### Draw lines and points
verb: plot
search: figure, plot, hold on, legend, xlabel
```
figure
plot({{x}}, {{y}}, 'b-', 'LineWidth', 1.5); hold on
plot({{x}}, {{y2}}, 'ro')
xlabel('x'), ylabel('y'), title('{{Title}}'), legend('model', 'data'), grid on
```

### Draw a surface or contour lines
verb: plot
search: meshgrid, surf, contour
```
[X, Y] = meshgrid(-2:0.1:2);
Z = {{X.^2 + Y.^2}};
surf(X, Y, Z)
contour(X, Y, Z, 20)
```

## Fit and optimise

### Fit a polynomial by least squares
verb: train
search: polyfit, polyval, normal equations
```
p = polyfit({{x}}, {{y}}, {{2}});       % highest power first
yhat = polyval(p, x);

M = [x(:).^2, x(:), ones(numel(x), 1)];
coef = M \ y(:);                        % same fit, any basis
```

### Minimise a function
verb: find
search: fminbnd, fminsearch, fzero
```
[xmin, fval] = fminbnd(@(x) {{(x - 1)^2}}, {{-5}}, {{5}});
xmin = fminsearch(@(v) {{v(1)^2 + v(2)^2}}, [1 1]);
x0 = fzero(@(x) {{cos(x) - x}}, 1);
```

### Solve a linear programme
verb: find
search: linprog, Optimization Toolbox
```
% minimise f'x with A x <= b, Aeq x = beq, lb <= x <= ub
[x, fval] = linprog({{[-3; -5]}}, {{[1 0; 0 2; 3 2]}}, {{[4; 12; 18]}}, [], [], [0; 0], []);
```
