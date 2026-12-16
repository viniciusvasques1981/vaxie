// O bundle do Design System lê React de window.React ao carregar: este módulo precisa vir antes dele.
import React from 'react';
(window as unknown as { React: typeof React }).React = React;
