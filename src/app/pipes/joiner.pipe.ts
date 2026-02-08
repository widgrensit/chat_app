import { Pipe, PipeTransform } from '@angular/core';
import { User } from '../models/user.model';

@Pipe({ name: 'joiner', standalone: true })
export class JoinerPipe implements PipeTransform {
  transform(value: any[], sep = ', '): string {
    if (!value) return '';
    const partition = value.slice(0, 3).map((user: User) => user.username);
    const others = value.length - 3;

    if (others > 0) {
      let partStr = partition.join(sep);
      if (partStr.length > 20) {
        partStr = partStr.substring(0, 18) + '...';
      }
      return partStr + ' and ' + others.toString() + ' others';
    } else if (value.length > 1) {
      return partition.join(sep);
    }
    return '';
  }
}
