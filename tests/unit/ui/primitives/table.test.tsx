import {cleanup, render, screen} from '@testing-library/react';
import {afterEach, describe, expect, test} from 'vitest';

import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '../../../../src/ui/primitives/table';

describe('Table primitive', () => {
  afterEach(() => {
    cleanup();
  });

  test('renders a full table with caption, header, body, footer', () => {
    const {container} = render(
      <Table>
        <TableCaption>Caption text</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Column A</TableHead>
            <TableHead>Column B</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>A1</TableCell>
            <TableCell>B1</TableCell>
          </TableRow>
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell>Total</TableCell>
            <TableCell>2</TableCell>
          </TableRow>
        </TableFooter>
      </Table>,
    );
    expect(screen.getByText('Caption text')).toBeInTheDocument();
    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(
      container.querySelector('[data-slot="table-container"]'),
    ).not.toBeNull();
    expect(
      container.querySelector('[data-slot="table-header"]'),
    ).not.toBeNull();
    expect(container.querySelector('[data-slot="table-body"]')).not.toBeNull();
    expect(
      container.querySelector('[data-slot="table-footer"]'),
    ).not.toBeNull();
    expect(container.querySelector('[data-slot="table-head"]')).not.toBeNull();
    expect(container.querySelector('[data-slot="table-cell"]')).not.toBeNull();
    expect(container.querySelector('[data-slot="table-row"]')).not.toBeNull();
    expect(
      container.querySelector('[data-slot="table-caption"]'),
    ).not.toBeNull();
  });

  test('Table merges custom className', () => {
    const {container} = render(<Table className="custom-tbl" />);
    expect(container.querySelector('table')?.className).toContain('custom-tbl');
  });

  test('TableHeader, Body, Footer, Row, Head, Cell, Caption merge custom classNames', () => {
    const {container} = render(
      <Table>
        <TableCaption className="cc">cap</TableCaption>
        <TableHeader className="hh">
          <TableRow className="rr">
            <TableHead className="th">H</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="bb">
          <TableRow>
            <TableCell className="td">C</TableCell>
          </TableRow>
        </TableBody>
        <TableFooter className="ff">
          <TableRow>
            <TableCell>F</TableCell>
          </TableRow>
        </TableFooter>
      </Table>,
    );
    expect(container.querySelector('.cc')).not.toBeNull();
    expect(container.querySelector('.hh')).not.toBeNull();
    expect(container.querySelector('.bb')).not.toBeNull();
    expect(container.querySelector('.ff')).not.toBeNull();
    expect(container.querySelector('.rr')).not.toBeNull();
    expect(container.querySelector('.th')).not.toBeNull();
    expect(container.querySelector('.td')).not.toBeNull();
  });
});
