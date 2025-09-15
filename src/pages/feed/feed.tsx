import { Preloader } from '@ui';
import { FeedUI } from '@ui-pages';
import { FC, useEffect } from 'react';
import { useSelector, useDispatch } from '../../services/store';
import { fetchPublicFeed } from '../../services/slices/publicFeedSlice';
import { fetchIngredients } from '../../services/slices/ingredientsSlice';

export const Feed: FC = () => {
  const orders = useSelector((state) => state.feed.orders);
  const isLoadingAmountOrders = useSelector((state) => state.feed.isLoading);
  const dispatch = useDispatch();
  const isLoadingIngredients = useSelector(
    (state) => state.ingredients.isLoading
  );
  useEffect(() => {
    dispatch(fetchPublicFeed());
    dispatch(fetchIngredients());
  }, [dispatch]);

  const handleGetFeeds = () => {
    dispatch(fetchPublicFeed());
  };

  if (isLoadingAmountOrders || isLoadingIngredients) {
    return <Preloader />;
  }
  return <FeedUI orders={orders} handleGetFeeds={handleGetFeeds} />;
};
