import React from 'react';
import CategoryListScreen from '../report-categories';
import { reportCategories } from 'constants/categories';
import { Category } from 'types/report';

const ReportScreen = () => {
  return (
    <CategoryListScreen
          categories={reportCategories}
          screenTitle="Report"
          navigationRoute="ReportDetail" onSelectCategory={function (category: Category): void {
              throw new Error('Function not implemented.');
          } }    />
  );
};

export default ReportScreen;
